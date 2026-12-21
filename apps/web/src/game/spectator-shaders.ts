// All spectators share a clock. Neighbours turn towards one another during
// voice peaks, then look back at the court together for big plays.
export const spectatorVertex = /* glsl */ `
attribute float part;
attribute vec4 seat;     // world position and height
attribute vec4 profile;  // yaw, hairstyle, variation, direction of companion
attribute vec3 shirt, skin, hair;
uniform float seconds;
uniform vec2 voices;
uniform vec3 reaction;   // applause envelope, surprise envelope, score intensity

varying vec3 pigment, local, expression;
varying float surface, variation, blink;
varying float light;

mat2 turn(float angle) {
  float c = cos(angle), s = sin(angle);
  return mat2(c, -s, s, c);
}

void main() {
  float id = abs(part), side = sign(part), seed = profile.z;
  float phase = seed * 37.0;
  variation = seed;
  blink = seconds > 0.0 ? smoothstep(0.994, 1.0, cos(seconds * (1.41 + 0.6*seed) + phase)) : 0.0;
  float style = profile.y;
  bool cap = style < 1.0;
  float respond = fract(seed * 17.0);
  float clapping = smoothstep(0.0, 0.8, reaction.x - 0.23 * respond)
    * (1.0 - smoothstep(0.28 + reaction.z * 0.58, 0.4 + reaction.z * 0.58, respond));
  float gasp = smoothstep(0.0, 0.79, reaction.y - 0.43 * respond);
  float gesture = fract(7.0 * seed);
  float excitement = clapping * reaction.z;
  float murmur = mix(voices.x, voices.y, smoothstep(-9.0, 9.0, seat.x));
  // Stable per-seat frequencies. Only a few pairs turn at a time, and
  // syllables animate the mouth much more than the arms or shoulders.
  float glance = sin(seconds * (0.53 + 0.51 * gesture) + phase);
  float speaking = smoothstep(0.71, 0.99, glance) * murmur;
  float nod = sin(seconds * (1.23 + 0.86 * seed) + phase);
  float sway = sin(seconds * (0.62 + 0.44 * respond) - phase);
  float beat = sin(seconds * (13.0 + 5.0 * seed) + phase);
  float bob = 0.006 * nod + 0.009 * speaking + excitement * (0.064 + 0.012 * beat) + (0.025 + gesture * 0.041) * gasp;
  float tilt = 0.054 * sway + 0.035 * nod + profile.w * speaking * 0.31;
  float lean = 0.009 * nod + (gesture - 0.44) * 0.12 * gasp + 0.012 * speaking;
  float shift = 0.018 * sway;
  vec3 head = vec3(shift, 0.813 + bob, 0.024 + lean);
  vec3 center = head;
  vec3 size = vec3(0.187, 0.207, 0.177);
  vec3 shade = skin;
  vec3 vertex = position;
  vec3 normal = position;
  bool onHead = id < 2.0 || id == 3.0 || id == 4.0 || id == 5.0;
  if (id == 1.0) {
    center += vec3(0.0, cap ? 0.124 : 0.095, -0.047);
    size = cap ? vec3(0.202, 0.136, 0.2) : vec3(0.206, 0.159, 0.195);
    if (style == 2.0) { center.y -= 0.098; center.z -= 0.031; size.y = 0.243; }
    shade = cap ? mix(shirt, vec3(0.94,0.91,0.78), step(0.5, seed)) : hair;
  } else if (id == 2.0) {
    center = vec3(shift * 0.55, 0.423 + bob * 0.56, lean * 0.6);
    size = vec3(0.206 + 0.027 * seed, 0.306 + bob * 0.44, 0.153);
    shade = shirt * (0.77 + 0.23 * vertex.y);
  } else if (id == 3.0) {
    center += cap ? vec3(0.0, 0.117, 0.155) : vec3(-0.063, 0.157, 0.063);
    size = cap ? vec3(0.19, 0.023, 0.128) : vec3(0.126, 0.081, 0.106);
    shade = cap ? mix(shirt, vec3(0.94,0.91,0.78), step(0.5,seed)) : hair;
    if (style == 2.0) { center += vec3(0.074, 0.068, -0.166); size = vec3(0.098); }
    if (style == 3.0) { center.x += 0.124; size.y *= 1.35; }
  } else if (id == 4.0) {
    center += vec3(0.0, -0.036, 0.17);
    size = vec3(0.022, 0.018, 0.02);
  } else if (id == 5.0) {
    center += vec3(0.184 * side, -0.012, 0.0);
    size = vec3(0.036, 0.055, 0.044);
  } else if (id == 6.0) {
    center = vec3(0.107 * side, 0.22, 0.121);
    size = vec3(0.107, 0.12, 0.19);
    shade = vec3(0.044, 0.084, 0.105);
  } else if (id == 11.0) {
    center = vec3(0.112 * side, 0.138, 0.216);
    size = vec3(0.076, 0.112, 0.08);
    shade = vec3(0.046, 0.089, 0.12);
  } else if (id == 12.0) {
    center = vec3(0.115 * side, 0.056, 0.244);
    size = vec3(0.082, 0.06, 0.118);
    shade = vec3(0.47, 0.49, 0.44);
  } else if (id >= 7.0) {
    vec3 shoulder = vec3(side * 0.158 + shift * 0.75, 0.56 + bob, lean);
    float raise = gasp * (gesture < 0.32 ? step(0.0, side * profile.w) : 1.0);
    vec3 elbow = vec3(side * 0.232, 0.335 + 0.108 * clapping + 0.116 * raise + bob, 0.09);
    vec3 hand = vec3(side * 0.14, 0.326 + 0.011 * nod, 0.242);
    hand.y += speaking * (0.052 + 0.012 * nod) * step(0.0, side * profile.w);
    vec3 clap = vec3(side * (0.047 + 0.067 * (1.0 + beat)) + 0.089 * (seed - 0.5),
      0.498 + bob + 0.147 * gesture + 0.009 * side, 0.256);
    hand = mix(hand, clap, clapping);
    vec3 cheek = vec3(side * (0.097 + 0.041 * seed), 0.701 + bob, 0.201);
    vec3 palmsUp = vec3(side * 0.251, 0.605 + bob, 0.232);
    hand = mix(hand, gesture < 0.69 ? cheek : palmsUp, raise);
    if (id < 9.0) {
      vec3 end = id == 7.0 ? shoulder : hand;
      vec3 axis = normalize(end - elbow);
      vec3 crossAxis = normalize(cross(axis, vec3(1.0,0.0,0.0)));
      mat3 basis = mat3(cross(axis,crossAxis), axis, crossAxis);
      center = 0.5 * (end + elbow);
      float radius = id == 7.0 ? 0.079 : 0.055;
      vertex = basis * (vertex * vec3(radius, length(end - elbow) * 0.5 + 0.055, radius));
      normal = basis * normal;
      size = vec3(1.0);
      if (id == 7.0) shade = shirt;
    } else {
      center = hand;
      size = vec3(0.065 - 0.014 * clapping, 0.09, 0.06);
      vertex.xy = turn(0.19 * side * (1.0 - clapping)) * vertex.xy;
      if (id == 10.0) { center += vec3(-side * 0.038, 0.008, 0.036); size = vec3(0.033,0.046,0.032); }
    }
  }

  vec3 p = vertex * size + center;
  if (onHead) {
    mat2 yaw = turn(tilt);
    mat2 pitch = turn(0.085 - 0.13 * gasp + 0.022 * nod);
    p -= head;
    p.yz = pitch * p.yz;
    p.xz = yaw * p.xz;
    p += head;
    normal.yz = pitch * normal.yz;
    normal.xz = yaw * normal.xz;
  }
  mat2 facing = turn(profile.x);
  p.xz = facing * p.xz;
  normal.xz = facing * normal.xz;
  p.y *= seat.w;
  p += seat.xyz;
  float sunlight = max(0.0, dot(normal, vec3(-0.409, 0.816, 0.409)));
  float roof = smoothstep(3.55, 5.8, seat.y);
  light = (0.48 + 0.14 * normal.y + 0.64 * sunlight) * (1.0 - 0.54 * roof);
  light *= 0.76 + 0.24 * smoothstep(0.2, 0.85, p.y - seat.y);
  if (id == 0.0) light *= 1.0 - (cap ? 0.28 : 0.08) * smoothstep(0.03,0.42,vertex.y);
  if (id == 2.0) light *= 0.78 + 0.22 * (1.0-smoothstep(0.28, 0.76, vertex.y));
  if (id == 3.0 && cap) light *= 0.62;
  pigment = shade;
  local = position;
  surface = id;
  expression = vec3(speaking, gasp, clapping);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

export const spectatorFragment = /* glsl */ `
varying vec3 pigment, local, expression;
varying float surface, light, variation, blink;

float oval(vec2 p, vec2 radius) {
  float d = length(p / radius);
  float edge = clamp(fwidth(d) * 0.5, 0.025, 0.65);
  return 1.0 - smoothstep(1.0 - edge, 1.0 + edge, d);
}

void main() {
  vec3 color = pigment;
  vec3 cream = vec3(0.98, 0.95, 0.84);
  if (surface == 0.0 && local.z > 0.0) {
    float chat = expression.x, surprise = expression.y, joy = expression.z;
    vec2 face = vec2(abs(local.x), local.y);
    vec3 dark = vec3(0.021,0.011,0.009);
    color *= 1.0 - 0.27 * smoothstep(0.28, 0.61, face.y);
    color = mix(color, vec3(0.85,0.175,0.114), 0.24 * oval(face-vec2(0.53,-0.29),vec2(0.205,0.114)));
    vec2 eye = face - vec2(0.346, 0.012);
    float shut = max(blink, joy * step(0.63, variation));
    eye.y += shut * (2.6*eye.x*eye.x - 0.02);
    color = mix(color, dark, oval(eye,vec2(0.101, mix(0.144 + 0.041*surprise - 0.035*joy, 0.035, shut))));
    color = mix(color, cream, (1.0-shut)*oval(eye-vec2(-0.019,0.052),vec2(0.033)));
    if (variation < 0.12) {
      float bridge = (1.0 - smoothstep(0.0,0.045,abs(eye.y-0.055)))*step(face.x,0.64);
      float lens = oval(eye,vec2(0.285,0.21));
      color = mix(color,vec3(0.015,0.043,0.064),max(bridge,lens));
      color += lens * smoothstep(-0.08,0.18,eye.y) * vec3(0.067,0.145,0.171);
    }
    vec2 brow = eye-vec2(0.02, 0.246 + 0.102*surprise + 0.04*joy);
    brow.y += 0.19*brow.x + 1.38*brow.x*brow.x;
    color = mix(color,dark,oval(brow,vec2(0.156,0.04)));
    float width = 0.16 + 0.086 * variation - 0.083*surprise + 0.069*joy;
    float height = 0.039 + 0.109*chat + 0.111*surprise + 0.092*joy;
    vec2 lips = face - vec2(0.0,-0.44 - 0.058 * joy - 0.042 * surprise);
    lips.y -= (1.0 - surprise)*1.38*lips.x*lips.x;
    float mouth = oval(lips,vec2(width,height));
    vec3 inside = mix(vec3(0.082,0.018,0.014),vec3(0.81,0.135,0.125),smoothstep(0.44,0.65,-lips.y/height));
    color = mix(color,mix(inside,cream,joy*smoothstep(0.012,0.052,lips.y)),mouth);
  } else if (surface == 2.0) {
    float stripe = variation < 0.48 ? 0.0 :
      1.0 - smoothstep(0.046,0.074,abs(local.y-0.15 + (variation>0.82 ? local.x*0.41 : 0.0)));
    color *= 0.84 + 0.16 * smoothstep(-0.57,0.25,local.y);
    color = mix(color, cream, 0.33*stripe + 0.6*smoothstep(0.58,0.68,local.y));
  }
  gl_FragColor = vec4(color * light, 1.0);
  #include <colorspace_fragment>
}
`;
