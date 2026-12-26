'use client';

import { useEffect, useRef } from 'react';

const MAX_RIPPLES = 14;
const RIPPLE_LIFETIME_MS = 920;
const LENS_SIZE = 500;
const MAX_DPR = 1.35;

type WaterSource = HTMLImageElement | HTMLVideoElement;

type RipplePoint = {
  bornAt: number;
  strength: number;
  vx: number;
  vy: number;
  x: number;
  y: number;
};

type RenderedMedia = {
  height: number;
  left: number;
  naturalHeight: number;
  naturalWidth: number;
  top: number;
  visibleBottom: number;
  visibleLeft: number;
  visibleRight: number;
  visibleTop: number;
  width: number;
};

const vertexShaderSource = `#version 300 es
precision highp float;

out vec2 vUv;

void main() {
  vec2 position = vec2(
    float((gl_VertexID << 1) & 2),
    float(gl_VertexID & 2)
  );
  vUv = position;
  gl_Position = vec4(position * 2.0 - 1.0, 0.0, 1.0);
}
`;

const fragmentShaderSource = `#version 300 es
precision highp float;

#define MAX_RIPPLES ${MAX_RIPPLES}

uniform sampler2D uTexture;
uniform vec4 uPoints[MAX_RIPPLES];
uniform vec2 uVelocity[MAX_RIPPLES];
uniform int uPointCount;

in vec2 vUv;
out vec4 outColor;

void main() {
  // Work in top-left screen coordinates. The uploaded canvas texture is
  // flipped once, so it can still be sampled in normal WebGL coordinates.
  vec2 screenUv = vec2(vUv.x, 1.0 - vUv.y);
  vec2 displacement = vec2(0.0);
  float influence = 0.0;

  for (int i = 0; i < MAX_RIPPLES; i++) {
    if (i >= uPointCount) break;

    vec4 point = uPoints[i];
    vec2 delta = screenUv - point.xy;
    float distanceToPoint = length(delta);
    float age = point.z;
    float strength = point.w;
    float decay = pow(max(0.0, 1.0 - age), 2.45);

    float radius = mix(0.055, 0.105, strength) + age * 0.075;
    float localField = exp(-2.45 * pow(distanceToPoint / max(radius, 0.001), 2.0));

    float waveFront = age * mix(0.085, 0.17, strength);
    float waveWidth = 0.022 + age * 0.025;
    float expandingWave = exp(
      -pow((distanceToPoint - waveFront) / waveWidth, 2.0)
    );
    float oscillation = sin(distanceToPoint * 82.0 - age * 15.0);
    vec2 radial = delta / max(distanceToPoint, 0.008);

    vec2 velocity = uVelocity[i];
    float velocityLength = length(velocity);
    vec2 direction = velocityLength > 0.001
      ? velocity / velocityLength
      : vec2(1.0, 0.0);
    vec2 tangent = vec2(-direction.y, direction.x);
    float along = dot(delta, direction);
    float across = dot(delta, tangent);
    float wake = exp(
      -pow((along + age * 0.045) / max(radius * 1.3, 0.001), 2.0)
      -pow(across / max(radius * 0.52, 0.001), 2.0)
    );
    float lateralFlow = sin(across * 54.0 - age * 10.0);

    vec2 ripple = radial * oscillation * (localField * 0.46 + expandingWave * 0.56);
    ripple += direction * wake * (0.44 + 0.32 * oscillation) * velocityLength;
    ripple += tangent * lateralFlow * wake * 0.16 * velocityLength;

    float weight = decay * strength * 0.82;
    displacement += ripple * weight;
    influence += max(localField, expandingWave * 0.72) * weight;
  }

  // Keep overlapping samples fluid without allowing fast movements to tear
  // the artwork. At 500 CSS pixels this stays within a controlled 2-6 px refraction.
  displacement /= max(1.0, influence * 0.72);
  float displacementLength = length(displacement);
  if (displacementLength > 1.0) {
    displacement /= displacementLength;
  }
  float refraction = mix(0.003, 0.011, min(influence, 1.0));
  vec2 displacedUv = clamp(screenUv + displacement * refraction, 0.002, 0.998);

  vec4 color = texture(uTexture, vec2(displacedUv.x, 1.0 - displacedUv.y));
  float canvasEdge = min(
    min(screenUv.x, 1.0 - screenUv.x),
    min(screenUv.y, 1.0 - screenUv.y)
  );
  float edgeFeather = smoothstep(0.0, 0.16, canvasEdge);
  float alpha = min(0.8, influence * 1.15) * edgeFeather * color.a;

  // The browser composites this canvas as premultiplied alpha. No tint,
  // glow, blur or extra colour is introduced.
  outColor = vec4(color.rgb * alpha, alpha);
}
`;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const intersectsPoint = (rect: DOMRect, x: number, y: number) =>
  x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;

function getNaturalSize(source: WaterSource) {
  if (source instanceof HTMLVideoElement) {
    return {
      height: source.videoHeight,
      width: source.videoWidth,
    };
  }

  return {
    height: source.naturalHeight,
    width: source.naturalWidth,
  };
}

function getObjectPositionOffset(
  value: string,
  freeSpace: number,
  axis: 'x' | 'y',
) {
  const normalized = value.toLowerCase();
  if (normalized.endsWith('%')) {
    return freeSpace * (Number.parseFloat(normalized) / 100 || 0);
  }
  if (normalized.endsWith('px')) {
    return Number.parseFloat(normalized) || 0;
  }
  if (normalized === 'left' || normalized === 'top') return 0;
  if (normalized === 'right' || normalized === 'bottom') return freeSpace;
  if (normalized === 'center') return freeSpace / 2;

  return axis === 'x' ? freeSpace / 2 : freeSpace / 2;
}

function getRenderedMedia(source: WaterSource): RenderedMedia | null {
  const rect = source.getBoundingClientRect();
  const natural = getNaturalSize(source);

  if (
    rect.width <= 0 ||
    rect.height <= 0 ||
    natural.width <= 0 ||
    natural.height <= 0
  ) {
    return null;
  }

  const style = window.getComputedStyle(source);
  const fit = style.objectFit || 'fill';
  const containScale = Math.min(
    rect.width / natural.width,
    rect.height / natural.height,
  );
  const coverScale = Math.max(
    rect.width / natural.width,
    rect.height / natural.height,
  );

  let width = rect.width;
  let height = rect.height;

  if (fit === 'contain' || fit === 'cover' || fit === 'scale-down' || fit === 'none') {
    let scale = fit === 'cover' ? coverScale : containScale;
    if (fit === 'none') scale = 1;
    if (fit === 'scale-down') scale = Math.min(1, containScale);
    width = natural.width * scale;
    height = natural.height * scale;
  }

  const positionParts = style.objectPosition.trim().split(/\s+/);
  const positionX = positionParts[0] || '50%';
  const positionY = positionParts[1] || '50%';
  const left = rect.left + getObjectPositionOffset(positionX, rect.width - width, 'x');
  const top = rect.top + getObjectPositionOffset(positionY, rect.height - height, 'y');

  return {
    height,
    left,
    naturalHeight: natural.height,
    naturalWidth: natural.width,
    top,
    visibleBottom: Math.min(rect.bottom, top + height),
    visibleLeft: Math.max(rect.left, left),
    visibleRight: Math.min(rect.right, left + width),
    visibleTop: Math.max(rect.top, top),
    width,
  };
}

function findWaterSource(x: number, y: number): WaterSource | null {
  const stackedElements = document.elementsFromPoint(x, y);

  for (const element of stackedElements) {
    if (
      (element instanceof HTMLImageElement || element instanceof HTMLVideoElement) &&
      element.matches('[data-water-source]')
    ) {
      const rendered = getRenderedMedia(element);
      if (
        rendered &&
        x >= rendered.visibleLeft &&
        x <= rendered.visibleRight &&
        y >= rendered.visibleTop &&
        y <= rendered.visibleBottom
      ) {
        return element;
      }
    }
  }

  const sources = Array.from(
    document.querySelectorAll<WaterSource>('[data-water-source]'),
  );

  for (let index = sources.length - 1; index >= 0; index -= 1) {
    const source = sources[index];
    const rect = source.getBoundingClientRect();
    if (!intersectsPoint(rect, x, y)) continue;

    const rendered = getRenderedMedia(source);
    if (
      rendered &&
      x >= rendered.visibleLeft &&
      x <= rendered.visibleRight &&
      y >= rendered.visibleTop &&
      y <= rendered.visibleBottom
    ) {
      return source;
    }
  }

  return null;
}

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
) {
  const shader = gl.createShader(type);
  if (!shader) return null;

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }

  return shader;
}

function createProgram(gl: WebGL2RenderingContext) {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
  const fragmentShader = compileShader(
    gl,
    gl.FRAGMENT_SHADER,
    fragmentShaderSource,
  );

  if (!vertexShader || !fragmentShader) {
    if (vertexShader) gl.deleteShader(vertexShader);
    if (fragmentShader) gl.deleteShader(fragmentShader);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    return null;
  }

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  return program;
}

function drawSourceRegion(
  context: CanvasRenderingContext2D,
  source: WaterSource,
  lensLeft: number,
  lensTop: number,
  size: number,
  dpr: number,
) {
  const rendered = getRenderedMedia(source);
  if (!rendered) return false;
  if (source instanceof HTMLVideoElement && source.readyState < 2) return false;
  if (source instanceof HTMLImageElement && !source.complete) return false;

  const lensRight = lensLeft + size;
  const lensBottom = lensTop + size;
  const overlapLeft = Math.max(lensLeft, rendered.visibleLeft);
  const overlapTop = Math.max(lensTop, rendered.visibleTop);
  const overlapRight = Math.min(lensRight, rendered.visibleRight);
  const overlapBottom = Math.min(lensBottom, rendered.visibleBottom);

  if (overlapRight <= overlapLeft || overlapBottom <= overlapTop) return false;

  const sourceX =
    ((overlapLeft - rendered.left) / rendered.width) * rendered.naturalWidth;
  const sourceY =
    ((overlapTop - rendered.top) / rendered.height) * rendered.naturalHeight;
  const sourceWidth =
    ((overlapRight - overlapLeft) / rendered.width) * rendered.naturalWidth;
  const sourceHeight =
    ((overlapBottom - overlapTop) / rendered.height) * rendered.naturalHeight;
  const destinationX = (overlapLeft - lensLeft) * dpr;
  const destinationY = (overlapTop - lensTop) * dpr;
  const destinationWidth = (overlapRight - overlapLeft) * dpr;
  const destinationHeight = (overlapBottom - overlapTop) * dpr;

  try {
    context.drawImage(
      source,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      destinationX,
      destinationY,
      destinationWidth,
      destinationHeight,
    );
    return true;
  } catch {
    return false;
  }
}

export function WaterDistortion() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!finePointer.matches || reducedMotion.matches) return;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      failIfMajorPerformanceCaveat: true,
      powerPreference: 'high-performance',
      premultipliedAlpha: true,
      preserveDrawingBuffer: false,
      stencil: false,
    });
    if (!gl) return;

    const program = createProgram(gl);
    if (!program) return;

    const texture = gl.createTexture();
    if (!texture) {
      gl.deleteProgram(program);
      return;
    }

    const pointsLocation = gl.getUniformLocation(program, 'uPoints[0]');
    const velocityLocation = gl.getUniformLocation(program, 'uVelocity[0]');
    const pointCountLocation = gl.getUniformLocation(program, 'uPointCount');
    const textureLocation = gl.getUniformLocation(program, 'uTexture');
    if (
      !pointsLocation ||
      !velocityLocation ||
      !pointCountLocation ||
      !textureLocation
    ) {
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    const pixelSize = Math.round(LENS_SIZE * dpr);
    canvas.width = pixelSize;
    canvas.height = pixelSize;
    canvas.style.width = `${LENS_SIZE}px`;
    canvas.style.height = `${LENS_SIZE}px`;

    const sourceCanvas = document.createElement('canvas');
    sourceCanvas.width = pixelSize;
    sourceCanvas.height = pixelSize;
    const sourceContext = sourceCanvas.getContext('2d', {
      alpha: true,
      desynchronized: true,
    });
    if (!sourceContext) {
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
      return;
    }

    gl.viewport(0, 0, pixelSize, pixelSize);
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      pixelSize,
      pixelSize,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null,
    );
    gl.uniform1i(textureLocation, 0);

    const rippleUniforms = new Float32Array(MAX_RIPPLES * 4);
    const velocityUniforms = new Float32Array(MAX_RIPPLES * 2);
    let ripples: RipplePoint[] = [];
    let activeSource: WaterSource | null = null;
    let animationFrame = 0;
    let running = false;
    let hasPointer = false;
    let pointerX = 0;
    let pointerY = 0;
    let lensCenterX = 0;
    let lensCenterY = 0;
    let previousX = 0;
    let previousY = 0;
    let previousTime = 0;
    let lastRippleX = Number.NEGATIVE_INFINITY;
    let lastRippleY = Number.NEGATIVE_INFINITY;
    let lastRippleTime = 0;

    const clearCanvas = () => {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    };

    const render = (now: number) => {
      animationFrame = 0;
      ripples = ripples.filter(
        (point) => now - point.bornAt < RIPPLE_LIFETIME_MS,
      );

      if (!activeSource?.isConnected || ripples.length === 0) {
        clearCanvas();
        canvas.dataset.active = 'false';
        running = false;
        if (ripples.length === 0) activeSource = null;
        return;
      }

      lensCenterX += (pointerX - lensCenterX) * 0.28;
      lensCenterY += (pointerY - lensCenterY) * 0.28;
      const lensLeft = lensCenterX - LENS_SIZE / 2;
      const lensTop = lensCenterY - LENS_SIZE / 2;
      canvas.style.transform = `translate3d(${lensLeft}px, ${lensTop}px, 0)`;

      sourceContext.clearRect(0, 0, pixelSize, pixelSize);
      const hasTexture = drawSourceRegion(
        sourceContext,
        activeSource,
        lensLeft,
        lensTop,
        LENS_SIZE,
        dpr,
      );

      if (!hasTexture) {
        clearCanvas();
        canvas.dataset.active = 'false';
        running = false;
        return;
      }

      rippleUniforms.fill(0);
      velocityUniforms.fill(0);
      let pointCount = 0;

      for (const point of ripples) {
        const normalizedX = (point.x - lensLeft) / LENS_SIZE;
        const normalizedY = (point.y - lensTop) / LENS_SIZE;
        if (
          normalizedX < -0.28 ||
          normalizedX > 1.28 ||
          normalizedY < -0.28 ||
          normalizedY > 1.28
        ) {
          continue;
        }

        const age = clamp((now - point.bornAt) / RIPPLE_LIFETIME_MS, 0, 1);
        const pointOffset = pointCount * 4;
        const velocityOffset = pointCount * 2;
        rippleUniforms[pointOffset] = normalizedX;
        rippleUniforms[pointOffset + 1] = normalizedY;
        rippleUniforms[pointOffset + 2] = age;
        rippleUniforms[pointOffset + 3] = point.strength;
        velocityUniforms[velocityOffset] = point.vx;
        velocityUniforms[velocityOffset + 1] = point.vy;
        pointCount += 1;
        if (pointCount >= MAX_RIPPLES) break;
      }

      if (pointCount === 0) {
        clearCanvas();
      } else {
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texSubImage2D(
          gl.TEXTURE_2D,
          0,
          0,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          sourceCanvas,
        );
        gl.uniform4fv(pointsLocation, rippleUniforms);
        gl.uniform2fv(velocityLocation, velocityUniforms);
        gl.uniform1i(pointCountLocation, pointCount);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        canvas.dataset.active = 'true';
      }

      animationFrame = window.requestAnimationFrame(render);
    };

    const startRendering = () => {
      if (running) return;
      running = true;
      animationFrame = window.requestAnimationFrame(render);
    };

    const addRipple = (
      x: number,
      y: number,
      bornAt: number,
      strength: number,
      vx: number,
      vy: number,
    ) => {
      ripples.push({ bornAt, strength, vx, vy, x, y });
      if (ripples.length > MAX_RIPPLES) {
        ripples = ripples.slice(-MAX_RIPPLES);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== 'mouse') return;

      const now = window.performance.now();
      const source = findWaterSource(event.clientX, event.clientY);
      if (!source) return;

      activeSource = source;
      pointerX = event.clientX;
      pointerY = event.clientY;

      if (!hasPointer) {
        hasPointer = true;
        lensCenterX = pointerX;
        lensCenterY = pointerY;
        previousX = pointerX;
        previousY = pointerY;
        previousTime = now;
        lastRippleX = pointerX;
        lastRippleY = pointerY;
        lastRippleTime = now;
        addRipple(pointerX, pointerY, now, 0.26, 0, 0);
        startRendering();
        return;
      }

      const deltaX = pointerX - previousX;
      const deltaY = pointerY - previousY;
      const elapsed = Math.max(8, now - previousTime);
      const distance = Math.hypot(deltaX, deltaY);
      const speed = clamp(distance / elapsed / 1.45, 0, 1);
      const directionX = distance > 0.01 ? deltaX / distance : 0;
      const directionY = distance > 0.01 ? deltaY / distance : 0;
      const strength = 0.26 + Math.sqrt(speed) * 0.5;
      const velocityScale = 0.18 + speed * 0.5;
      const distanceFromRipple = Math.hypot(
        pointerX - lastRippleX,
        pointerY - lastRippleY,
      );

      if (distanceFromRipple >= 13 || now - lastRippleTime >= 34) {
        const steps = Math.min(2, Math.max(1, Math.ceil(distanceFromRipple / 30)));
        for (let step = 1; step <= steps; step += 1) {
          const progress = step / steps;
          addRipple(
            lastRippleX + (pointerX - lastRippleX) * progress,
            lastRippleY + (pointerY - lastRippleY) * progress,
            now - (steps - step) * 5,
            strength,
            directionX * velocityScale,
            directionY * velocityScale,
          );
        }
        lastRippleX = pointerX;
        lastRippleY = pointerY;
        lastRippleTime = now;
      }

      previousX = pointerX;
      previousY = pointerY;
      previousTime = now;
      startRendering();
    };

    const handlePointerLeave = () => {
      // Keep the current field alive so it damps naturally at the viewport edge.
      startRendering();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', handlePointerLeave);
    clearCanvas();

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.documentElement.removeEventListener('mouseleave', handlePointerLeave);
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="water-distortion-canvas"
      data-active="false"
      aria-hidden="true"
    />
  );
}
