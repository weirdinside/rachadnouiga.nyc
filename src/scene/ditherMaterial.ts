import * as THREE from 'three'

/**
 * Stylised earth shading: the diffuse map is sampled on a coarse texel grid and
 * the lit result is quantised to a handful of levels per channel, with an 8x8
 * ordered-dither threshold applied in *screen* space. That combination is what
 * reads as a bitmap — chunky texels, a fixed pixel dot pattern that stays put
 * while the globe turns underneath it — without throwing the colour away.
 */

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  varying vec3 vObjPos;

  void main() {
    // The map is stored flipped, so u has to be mirrored to put the continents
    // back the right way round; globeGeometry measures its longitude basis
    // against this same mirrored map.
    vUv = vec2(1.0 - uv.x, uv.y);
    // Object space, which globeGeometry has already rotated onto the world axes.
    // The country overlay derives its own lat/lon from this rather than reusing
    // vUv, so it never has to care how the asset was authored.
    vObjPos = position;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const fragmentShader = /* glsl */ `
  precision highp float;

  uniform sampler2D uMap;
  uniform vec3 uLightDir;
  uniform vec3 uNightTint;
  uniform vec3 uRimColor;
  uniform vec3 uTerminatorTint;
  uniform vec2 uTexels;
  uniform float uPixel;
  uniform float uLevels;
  uniform float uDim;
  uniform float uSaturation;
  uniform float uHighlight;
  uniform sampler2D uOverlay;
  uniform float uOverlayMix;
  uniform float uLonSign;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  varying vec3 vObjPos;

  // Classic recursive Bayer construction — cheap, and avoids the dynamic array
  // indexing that GLSL ES 1.00 will not allow.
  float bayer2(vec2 a) {
    a = floor(a);
    return fract(a.x / 2.0 + a.y * a.y * 0.75);
  }
  float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
  float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer4(a); }

  vec3 saturate3(vec3 c, float amount) {
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    return mix(vec3(l), c, amount);
  }

  void main() {
    // snap to a coarse texel grid: a low-res bitmap of the earth
    vec2 uv = (floor(vUv * uTexels) + 0.5) / uTexels;
    vec3 albedo = texture2D(uMap, uv).rgb;
    albedo = saturate3(albedo, uSaturation);

    // Countries visited. Derived from object space rather than vUv: globeGeometry
    // has already rotated north to +Y and the prime meridian to +Z, so this is the
    // inverse of its latLonToVector and owes nothing to the asset's own UVs.
    // Blended before lighting so the fills posterise and catch the terminator
    // exactly like land, instead of sitting on top as flat stickers.
    if (uOverlayMix > 0.001) {
      vec3 sphere = normalize(vObjPos);
      float lat = degrees(asin(clamp(sphere.y, -1.0, 1.0)));
      float lon = degrees(atan(sphere.x, sphere.z)) * uLonSign;
      vec2 overlayUv = vec2(lon / 360.0 + 0.5, 0.5 - lat / 180.0);
      // the same coarse grid the albedo snapped to, so fills line up with texels
      overlayUv = (floor(overlayUv * uTexels) + 0.5) / uTexels;
      vec4 overlay = texture2D(uOverlay, overlayUv);
      albedo = mix(albedo, overlay.rgb, overlay.a * uOverlayMix);
    }

    vec3 n = normalize(vWorldNormal);
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float ndl = dot(n, normalize(uLightDir));

    // hard-ish terminator, in keeping with the low colour count
    float day = smoothstep(-0.22, 0.42, ndl);
    float dusk = pow(1.0 - abs(ndl), 7.0) * day;

    // Night keeps a hint of the map but sheds most of its chroma, otherwise the
    // dither turns near-black pixels into loud confetti.
    vec3 night = mix(vec3(dot(albedo, vec3(0.2126, 0.7152, 0.0722))), albedo, 0.4);
    night = night * uNightTint * 1.5 + vec3(0.03, 0.038, 0.06);

    vec3 lit = mix(night, albedo * uHighlight, day);
    lit += uTerminatorTint * dusk * 0.55;

    // fresnel rim so the silhouette stays legible against a dark page
    float fres = pow(1.0 - max(dot(n, viewDir), 0.0), 3.5);
    lit += uRimColor * fres * (0.35 + 0.65 * day) * 0.85;

    lit *= uDim;

    // ordered dithering, then posterise
    float threshold = bayer8(gl_FragCoord.xy / uPixel);
    float steps = max(uLevels - 1.0, 1.0);
    vec3 quantised = floor(clamp(lit, 0.0, 1.0) * steps + threshold) / steps;

    gl_FragColor = vec4(quantised, 1.0);
    #include <colorspace_fragment>
  }
`

export type DitherUniforms = {
  uMap: { value: THREE.Texture | null }
  uLightDir: { value: THREE.Vector3 }
  uNightTint: { value: THREE.Color }
  uRimColor: { value: THREE.Color }
  uTerminatorTint: { value: THREE.Color }
  uTexels: { value: THREE.Vector2 }
  uPixel: { value: number }
  uLevels: { value: number }
  uDim: { value: number }
  uSaturation: { value: number }
  uHighlight: { value: number }
  uOverlay: { value: THREE.Texture | null }
  /** 0 on every route but travel, eased so the countries fade in as the globe settles */
  uOverlayMix: { value: number }
  /** sign of increasing longitude, measured by buildGlobeFrame */
  uLonSign: { value: number }
}

export function createDitherMaterial(map: THREE.Texture) {
  const uniforms: DitherUniforms = {
    uMap: { value: map },
    uLightDir: { value: new THREE.Vector3(-0.78, 0.3, 0.62).normalize() },
    uNightTint: { value: new THREE.Color('#1c2440') },
    uRimColor: { value: new THREE.Color('#2f6a86') },
    uTerminatorTint: { value: new THREE.Color('#ff7a3d') },
    uTexels: { value: new THREE.Vector2(320, 160) },
    uPixel: { value: 3 },
    uLevels: { value: 5 },
    uDim: { value: 1 },
    uSaturation: { value: 1.25 },
    uHighlight: { value: 1.18 },
    uOverlay: { value: null },
    uOverlayMix: { value: 0 },
    uLonSign: { value: 1 },
  }

  const material = new THREE.ShaderMaterial({
    uniforms: uniforms as unknown as Record<string, THREE.IUniform>,
    vertexShader,
    fragmentShader,
  })

  return { material, uniforms }
}
