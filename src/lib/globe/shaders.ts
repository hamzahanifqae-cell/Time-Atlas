/**
 * Day/night Earth shader. Light comes from the real direction of the sun (both normal and
 * sunDirection are in the same world-space frame the globe mesh is built in — see
 * src/lib/geo/sphere.ts for the shared lat/lon -> vector convention).
 * `dot(normal, sunDirection)` is the cosine of the sun's elevation at that point: positive
 * means daylight, negative means night. On top of the day/night blend it adds:
 *  - brightness that falls off from noon toward sunrise and sunset,
 *  - a gradual twilight fade across the terminator, as seen from space,
 *  - city lights that only switch on once the sun has set,
 *  - a sun glint on the oceans and a sunlit atmosphere at the edge of the day side.
 * It is a visual approximation, not a precise sunrise/sunset calculation.
 */
export const earthVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;

  void main() {
    vUv = uv;
    // The globe mesh is never rotated (the camera orbits instead — see GlobeCanvas.tsx), so
    // its object space IS world space, and the raw vertex normal can be compared directly
    // against a world-space sun direction without a normal-matrix transform. Using
    // normalMatrix here would put vNormal in view space, which rotates with the camera and
    // would make the terminator incorrectly swing around as the user drags the globe.
    vNormal = normalize(normal);
    vWorldPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const earthFragmentShader = /* glsl */ `
  uniform sampler2D dayMap;
  uniform sampler2D nightMap;
  uniform vec3 sunDirection;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec3 n = normalize(vNormal);
    vec3 sun = normalize(sunDirection);
    vec3 viewDir = normalize(cameraPosition - vWorldPosition);
    float cosSun = dot(n, sun);

    vec3 day = texture2D(dayMap, vUv).rgb;
    vec3 lights = texture2D(nightMap, vUv).rgb;

    // Textures are sampled in linear light; the colorspace include at the end converts the
    // result for the screen. Without it the day side renders far darker than the image.

    // Day and night: a clear boundary, softened over a few degrees like real twilight.
    float daylight = smoothstep(-0.05, 0.12, cosSun);
    // Sunlight is strongest where the sun is high and weaker toward sunrise and sunset.
    float shade = 0.3 + 0.9 * pow(clamp(cosSun, 0.0, 1.0), 0.5);
    vec3 dayColor = day * shade;

    // Sun glint on water (oceans are the blue-dominant parts of the day texture).
    float ocean = smoothstep(0.01, 0.06, day.b - day.r);
    vec3 halfway = normalize(sun + viewDir);
    float glint = pow(max(dot(n, halfway), 0.0), 120.0) * ocean * daylight;
    dayColor += vec3(1.0, 0.9, 0.75) * glint * 0.22;

    // Night: dark land and sea, with city lights that switch on once the sun has set.
    float darkness = 1.0 - smoothstep(-0.15, 0.0, cosSun);
    vec3 nightColor = day * 0.012 + lights * (0.1 + 1.4 * darkness) + vec3(0.0006, 0.0012, 0.003);

    vec3 color = mix(nightColor, dayColor, daylight);

    // Atmosphere at the edge of the globe, lit blue on the day side only.
    float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0);
    color += vec3(0.07, 0.22, 0.7) * fresnel * smoothstep(-0.1, 0.3, cosSun) * 0.6;
    color += vec3(0.002, 0.006, 0.016) * fresnel;

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

/** Glow shell just outside the globe: bright where the sun lights the air, faint at night. */
export const atmosphereVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewNormal;

  void main() {
    vNormal = normalize(normal);
    vViewNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const atmosphereFragmentShader = /* glsl */ `
  uniform vec3 sunDirection;

  varying vec3 vNormal;
  varying vec3 vViewNormal;

  void main() {
    float cosSun = dot(normalize(vNormal), normalize(sunDirection));
    // Rendered on the back faces, so the glow peaks just outside the globe's silhouette.
    // Back faces point away from the camera: -z is ~0 at the shell's outer edge and grows toward
    // the globe, so the glow fades out smoothly into space.
    float glow = pow(smoothstep(0.0, 0.4, -normalize(vViewNormal).z), 1.6);
    float lit = smoothstep(-0.35, 0.3, cosSun);
    vec3 color = mix(vec3(0.003, 0.01, 0.03), vec3(0.07, 0.28, 1.0), lit);
    gl_FragColor = vec4(color, glow * (0.15 + 0.85 * lit));
    #include <colorspace_fragment>
  }
`;

/** The Sun's disc: limb darkening (bright white-yellow centre, deeper orange edge) over a
 *  granulated surface with a few sunspots. Unlit, since it is the light source. */
export const sunVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vViewNormal;

  void main() {
    vUv = uv;
    vViewNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const sunFragmentShader = /* glsl */ `
  uniform sampler2D surface;

  varying vec2 vUv;
  varying vec3 vViewNormal;

  void main() {
    float mu = clamp(dot(normalize(vViewNormal), vec3(0.0, 0.0, 1.0)), 0.0, 1.0);
    float limb = pow(mu, 0.5);
    vec3 color = mix(vec3(0.9, 0.16, 0.01), vec3(1.0, 0.86, 0.52), limb);
    float grain = texture2D(surface, vUv).r;
    color *= 0.55 + 0.65 * grain;
    color *= 0.55 + 0.6 * limb;
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;
