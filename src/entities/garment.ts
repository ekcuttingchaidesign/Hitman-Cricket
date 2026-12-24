import * as THREE from 'three';

/** A tailored jersey: elliptical sections through waist, chest, shoulders and neck.
 * Authored in the existing rig's coordinates so no stroke or contact point moves.
 * The profile is continuous; there is no second chest shell intersecting it.
 */
export function jerseyGeometry(rows = 32, sides = 24) {
  const profile = new THREE.CatmullRomCurve3([
    new THREE.Vector3(.164, -.337, .124),
    new THREE.Vector3(.166, -.315, .129),
    new THREE.Vector3(.156, -.23, .128),
    new THREE.Vector3(.181, -.12, .141),
    new THREE.Vector3(.216, -.025, .148),
    new THREE.Vector3(.220, .045, .144),
    new THREE.Vector3(.184, .105, .121),
    new THREE.Vector3(.108, .143, .087),
    new THREE.Vector3(.062, .165, .064),
  ]);
  const vertices: number[] = [], uv: number[] = [], indices: number[] = [];
  for (let j = 0; j <= rows; j++) {
    const p = profile.getPoint(j / rows);
    for (let i = 0; i <= sides; i++) {
      const angle = i / sides * Math.PI * 2;
      vertices.push(Math.sin(angle) * p.x, p.y, Math.cos(angle) * p.z);
      uv.push(i / sides, j / rows);
      if (j < rows && i < sides) {
        const a = j * (sides + 1) + i, b = a + sides + 1;
        indices.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices); geometry.computeVertexNormals();
  // Average the duplicated seam normals: no bright zipper down the jersey.
  const normals = geometry.getAttribute('normal');
  for (let j = 0; j <= rows; j++) {
    const a = j * (sides + 1), b = a + sides;
    const n = new THREE.Vector3().fromBufferAttribute(normals, a)
      .add(new THREE.Vector3().fromBufferAttribute(normals, b)).normalize();
    normals.setXYZ(a, n.x, n.y, n.z); normals.setXYZ(b, n.x, n.y, n.z);
  }
  return geometry;
}

/** How far a sewn patch stands off the shirt, in metres: clear of it from the far end, too thin to see from the side. */
const SEWN = .003;

/**
 * A patch sewn on the jersey, in the torso's own coordinates: the placket, the
 * badge and the strokes of the number. They were flat boxes, and the chest is
 * round both ways, so each stood off it at one end and sank into it at the
 * other. This lies on the cloth's own facets (the shirt as it is worn, 16 rows
 * by 24), its edge turned in under them so no gap shows. `x`, `y`: its middle.
 */
export function sewnPatch(x: number, y: number, width: number, height: number, side: 1 | -1) {
  const shirt = jerseyGeometry(16, 24), p = shirt.getAttribute('position'), index = shirt.index!;
  const facets: THREE.Triangle[] = [];
  for (let i = 0; i < index.count; i += 3) {
    const [a, b, c] = [0, 1, 2].map(k => new THREE.Vector3().fromBufferAttribute(p, index.getX(i + k)));
    if ((a.z + b.z + c.z) * side <= 0) continue;
    if (Math.max(a.y, b.y, c.y) < y - height || Math.min(a.y, b.y, c.y) > y + height) continue;
    facets.push(new THREE.Triangle(a, b, c));
  }
  shirt.dispose();
  const ray = new THREE.Ray(new THREE.Vector3(), new THREE.Vector3(0, 0, -side)), out = new THREE.Vector3();
  const vertices: number[] = [], uv: number[] = [], indices: number[] = [];
  // Rows and columns half a centimetre or so apart, and a hem all round.
  const across = Math.ceil(width / .006) + 2, up = Math.ceil(height / .008) + 2;
  for (let j = 0; j <= up; j++) for (let i = 0; i <= across; i++) {
    const u = THREE.MathUtils.clamp((i - 1) / (across - 2), 0, 1), v = THREE.MathUtils.clamp((j - 1) / (up - 2), 0, 1);
    const hem = i === 0 || j === 0 || i === across || j === up;
    ray.origin.set(x + (u - .5) * width * side, y + (v - .5) * height, side);
    const facet = facets.find(t => ray.intersectTriangle(t.a, t.b, t.c, true, out));
    if (!facet) throw new Error('A patch has to lie on the shirt');
    out.addScaledVector(facet.getNormal(new THREE.Vector3()), hem ? -SEWN : SEWN);
    vertices.push(out.x, out.y, out.z); uv.push(u, v);
    if (i < across && j < up) {
      const a = j * (across + 1) + i, b = a + across + 1;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices); geometry.computeVertexNormals();
  return geometry;
}
