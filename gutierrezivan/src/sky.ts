export type Realm = "heaven" | "fall";

// order matches the numbers in the shader
export const EFFECTS = ["glimpse", "halo", "ripple", "ash", "static", "lens"] as const;
export type Effect = (typeof EFFECTS)[number];

let effect: Effect = "glimpse";
export function setEffect(next: Effect) {
  effect = next;
}

// public domain engravings by gustave doré
const PICTURES = {
  heaven: ["/images/angels/rose.jpg", "/images/angels/host.jpg", "/images/angels/war.jpg"],
  fall: ["/images/angels/war.jpg", "/images/angels/host.jpg"],
};

const PIXEL = 2; // css pixels per drawn pixel
const FRAME = 1000 / 31; // about 30fps to save phone batteries
const TRAIL = 14; // points the pointer leaves behind
const STEP = 20; // drawn pixels between points

const VERTEX = "attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }";

const FRAGMENT = `
precision highp float;
uniform sampler2D a, b, c;
uniform vec2 size, gap;
uniform vec3 ratio, trail[14]; // trail is x, y and age in seconds
uniform float time, below, wide, scroll, dark, effect;

float bayer2(vec2 p) { p = mod(floor(p), 2.); return mod(2. * p.x + 3. * p.y, 4.); }
float bayer(vec2 p) { return (16. * bayer2(p) + 4. * bayer2(p / 2.) + bayer2(p / 4.)) / 64.; }
float hash(float x) { return fract(sin(x * 91.7) * 4373.5); }

// centered on cx and always taller than the screen
float engraving(sampler2D s, vec2 p, float r, float cx, float k, vec2 focus) {
  float w = max(k * size.x, 1.15 * size.y * r);
  vec2 uv = (p - vec2(cx * size.x, .5 * size.y)) / vec2(w, w / r) + focus;
  uv = 1. - abs(1. - mod(uv, 2.));
  return texture2D(s, .03 + .94 * uv).r;
}

float fallen(sampler2D s, vec2 q, float r, float cx, float k) {
  return pow(engraving(s, q, r, cx, k, vec2(.5, .36 + scroll * .02)), .8) * 1.35;
}

float risen(sampler2D s, vec2 q, float r) {
  return pow(engraving(s, q, r, mix(.5, .72, wide), mix(1., .6, wide), vec2(.5, .56 + scroll * .02)), .6) * 1.25;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);

  // slow drift
  vec2 q = p + vec2(sin(p.y * .021 + time * .5), cos(p.x * .017 + time * .4)) * 2.5;

  // a few rows slip sideways
  float row = floor(p.y / 7.), beat = floor(time * 3.);
  q.x += step(.985, hash(row + beat * .37)) * 18. * (hash(row * 3.1 + beat) - .5) * (.3 + dark);

  // how recently the pointer was near here
  float heat = 0., band = 0.;
  vec2 wave = vec2(0.);
  for (int i = 0; i < 14; i++) {
    vec2 d = p - trail[i].xy;
    float l = length(d) + .01, age = trail[i].z;
    float life = exp(-age * 1.6);
    heat += life * exp(-l * l / 1100.);
    band = max(band, life * exp(-d.y * d.y / 500. - d.x * d.x / 12000.));
    float ring = (l - age * 70.) / 9.;
    wave += d / l * sin(ring * 2.2) * exp(-ring * ring) * exp(-age * 1.5) * min(1., age * 8.);
  }
  heat = min(1., heat);
  vec2 head = p - trail[0].xy;
  float there = step(trail[0].z, .001);

  float glimpse = 0., halo = 0., clear = 0.;
  if (effect < .5) {
    glimpse = heat;
  } else if (effect < 1.5) {
    // a tilted ring that floats over the pointer
    vec2 h = head + vec2(0., 17.);
    h = mat2(.985, .17, -.17, .985) * h / vec2(25., 7.);
    halo = there * exp(-pow((length(h) - 1.) * 4.5, 2.));
    clear = there * exp(-dot(head, head) / 1700.);
  } else if (effect < 2.5) {
    q -= wave * 26.;
  } else if (effect < 3.5) {
    float seed = hash(p.x * .71 + p.y * 1.93);
    q += (vec2(hash(seed * 13.7), hash(seed * 7.3) + .4) - .5) * heat * 46.;
  } else if (effect < 4.5) {
    float slip = floor(p.y / 3.);
    q.x += (hash(slip + floor(time * 9.) * 1.7) - .5) * band * 90.;
  } else {
    q -= head / (length(head) + .01) * 22. * there * exp(-dot(head, head) / 9000.);
  }

  // phones show the picture faintly behind text and fully in the gap
  float open = 1. - smoothstep(gap.y * .55, gap.y * 1.15, abs(p.y - gap.x));
  float side = smoothstep(.38, .68, p.x / size.x);
  float art = mix(open, side, wide); // 0 where there is text

  // the glimpse stays off the text so it can still be read
  glimpse *= mix(mix(1., art, below), art, dark);
  float night = step(.12 + .76 * bayer(p + 3.), glimpse);
  night = abs(dark - night);

  float v;
  if (night > .5) {
    if (dark > .5) {
      v = fallen(a, q, ratio.x, mix(.5, .7, wide), mix(1., .64, wide)) * mix(mix(.26, 1., open), side, wide);
    } else {
      float hero = wide * step(below, .5);
      v = fallen(c, q, ratio.z, mix(mix(.5, .7, wide), .5, hero), mix(mix(1., .64, wide), 1., hero));
    }
    v += halo * 1.2 + clear * .3;
  } else {
    if (dark > .5) {
      v = risen(b, q, ratio.y);
    } else {
      vec2 o = p - size * .5;
      float hero = engraving(a, size * .5 + (q - size * .5) * (1. + .03 * sin(time * .25)), ratio.x, .5, 1., vec2(.5, .42));
      hero = pow(hero, mix(1.8, 1.15, wide)) * 1.12 + .4 * exp(-dot(o, o) / (size.y * size.y * .05));
      v = mix(hero, mix(1., risen(b, q, ratio.y), mix(mix(.16, 1., open), side, wide)), below);
    }
    v = mix(v, 1., clear) - halo * .85;
  }

  float n = floor(clamp(v, 0., 1.) * 3. + bayer(p) * .98);
  vec3 ink;
  if (night > .5) ink = n < .5 ? vec3(.02, .02, .027) : n < 1.5 ? vec3(.13, .17, .27) : n < 2.5 ? vec3(.5, .6, .79) : vec3(.93, .96, 1.);
  else ink = n < .5 ? vec3(.33, .43, .62) : n < 1.5 ? vec3(.62, .72, .87) : n < 2.5 ? vec3(.86, .89, .96) : vec3(.953, .965, .984);
  gl_FragColor = vec4(ink, 1.);
}`;

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`could not load ${src}`));
    image.src = src;
  });
}

function buildProgram(gl: WebGLRenderingContext, images: HTMLImageElement[]) {
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? "sky shader failed");
  }
  gl.useProgram(program);

  // one triangle that covers the screen
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);

  images.forEach((image, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  });

  return (name: string) => gl.getUniformLocation(program, name);
}

// draws until the returned function is called
// without webgl the css background stays
export function paintSky(canvas: HTMLCanvasElement, realm: Realm) {
  const gl = canvas.getContext("webgl", { antialias: false });
  const section = canvas.closest(".realm");
  if (!gl || !section) return () => {};

  const stop = new AbortController();
  const { signal } = stop;
  const gapBox = section.querySelector(".gap");
  const belowHero = section.querySelector("[data-below-hero]");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const wideScreen = matchMedia("(min-width: 821px)");
  const mouse = { x: 0, y: 0, here: false };
  const trail: { x: number; y: number; age: number }[] = [];

  let images: HTMLImageElement[] = [];
  let uniform: ReturnType<typeof buildProgram> | undefined;
  let visible = false;
  let frame = 0;
  let last = 0;
  let drawn = 0;

  const draw = (ms: number) => {
    if (!uniform || gl.isContextLost()) return;
    const box = canvas.getBoundingClientRect();
    const width = Math.ceil(box.width / PIXEL);
    const height = Math.ceil(box.height / PIXEL);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }

    const gap = gapBox?.getBoundingClientRect();
    const start = belowHero?.getBoundingClientRect().top ?? 0;
    const ratio = (i: number) => (images[i] ? images[i].width / images[i].height : 1);
    gl.uniform1i(uniform("a"), 0);
    gl.uniform1i(uniform("b"), 1);
    gl.uniform1i(uniform("c"), images.length - 1);
    gl.uniform3f(uniform("ratio"), ratio(0), ratio(1), ratio(2));
    gl.uniform1f(uniform("effect"), EFFECTS.indexOf(effect));
    gl.uniform2f(uniform("size"), width, height);

    // the first point is the pointer and the rest are where it has been
    const seconds = Math.min(0.1, (ms - drawn) / 1000);
    drawn = ms;
    for (const point of trail) point.age += seconds;
    const x = (mouse.x - box.left) / PIXEL;
    const y = (mouse.y - box.top) / PIXEL;
    if (mouse.here && (!trail[0] || trail[0].age > 1.5 || Math.hypot(x - trail[0].x, y - trail[0].y) > STEP)) {
      trail.unshift({ x, y, age: 0 });
      trail.length = Math.min(trail.length, TRAIL - 1);
    }
    const points = new Float32Array(TRAIL * 3).fill(99);
    if (mouse.here && !still.matches) points.set([x, y, 0]);
    trail.forEach((point, i) => points.set([point.x, point.y, point.age], (i + 1) * 3));
    gl.uniform3fv(uniform("trail"), points);
    gl.uniform2f(uniform("gap"), gap ? ((gap.top + gap.bottom) / 2 - box.top) / PIXEL : 0, gap ? gap.height / 2 / PIXEL + 1 : 1);
    gl.uniform1f(uniform("below"), Math.min(1, Math.max(0, 1.15 - start / innerHeight)));
    gl.uniform1f(uniform("wide"), wideScreen.matches ? 1 : 0);
    gl.uniform1f(uniform("scroll"), -section.getBoundingClientRect().top / innerHeight);
    gl.uniform1f(uniform("dark"), realm === "fall" ? 1 : 0);
    gl.uniform1f(uniform("time"), still.matches ? 0 : ms / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const loop = (ms: number) => {
    frame = requestAnimationFrame(loop);
    if (ms - last < FRAME - 1) return;
    last = ms;
    draw(ms);
  };

  const wake = () => {
    cancelAnimationFrame(frame);
    if (!visible || !uniform) return;
    if (still.matches) draw(0);
    else frame = requestAnimationFrame(loop);
  };

  const drawStill = () => {
    if (still.matches && visible) draw(0);
  };

  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  });
  watcher.observe(section);

  addEventListener("scroll", drawStill, { passive: true, signal });
  addEventListener("resize", drawStill, { signal });
  still.addEventListener("change", wake, { signal });
  for (const type of ["pointermove", "pointerdown"] as const) {
    addEventListener(type, (event) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
      mouse.here = !still.matches;
    }, { signal });
  }
  document.documentElement.addEventListener("pointerleave", () => {
    mouse.here = false;
  }, { signal });
  // let go when a finger lifts or turns into a scroll
  for (const type of ["pointerup", "pointercancel"] as const) {
    addEventListener(type, (event) => {
      if (event.pointerType !== "mouse") mouse.here = false;
    }, { signal });
  }

  // phones drop webgl when the tab is in the background
  canvas.addEventListener("webglcontextlost", (event) => event.preventDefault(), { signal });
  canvas.addEventListener("webglcontextrestored", () => {
    if (!images.length) return;
    uniform = buildProgram(gl, images);
    wake();
  }, { signal });

  Promise.all(PICTURES[realm].map(loadImage))
    .then((loaded) => {
      if (signal.aborted) return;
      images = loaded;
      uniform = buildProgram(gl, images);
      wake();
    })
    .catch((error) => console.error(error));

  return () => {
    stop.abort();
    watcher.disconnect();
    cancelAnimationFrame(frame);
  };
}
