import {
  CircleGeometry,
  Color,
  ConeGeometry,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Quaternion,
  Vector3,
} from 'three';

const TUFTS = 90;
const LENGTH = 24;

/** Plain ground with grass tufts that show how far the animal has walked. */
export class Ground {
  readonly group = new Group();
  private readonly plane: Mesh<CircleGeometry, MeshLambertMaterial>;
  private readonly tufts: InstancedMesh<ConeGeometry, MeshLambertMaterial>;
  private readonly spots: { x: number; z: number; size: number; turn: number }[];

  constructor(shadows: boolean) {
    this.plane = new Mesh(new CircleGeometry(60, 48), new MeshLambertMaterial({ color: 0x9fb573 }));
    this.plane.rotation.x = -Math.PI / 2;
    this.plane.receiveShadow = shadows;
    this.tufts = new InstancedMesh(new ConeGeometry(0.05, 0.22, 4), new MeshLambertMaterial({ color: 0x7f9a55 }), TUFTS);
    this.tufts.frustumCulled = false;
    this.spots = Array.from({ length: TUFTS }, (_, i) => ({
      // The golden ratio spreads the tufts evenly without visible rows.
      x: (((i * 0.618034) % 1) - 0.5) * 16,
      z: (i / TUFTS) * LENGTH,
      size: 0.6 + ((i * 7) % 10) / 12,
      turn: i,
    }));
    this.group.add(this.plane, this.tufts);
    this.update(0);
  }

  update(distance: number): void {
    const matrix = new Matrix4();
    const rotation = new Quaternion();
    const up = new Vector3(0, 1, 0);
    this.spots.forEach(({ x, z, size, turn }, i) => {
      const along = (((z - distance) % LENGTH) + LENGTH) % LENGTH;
      rotation.setFromAxisAngle(up, turn);
      matrix.compose(new Vector3(x, 0.1 * size, along - LENGTH / 2), rotation, new Vector3(size, size, size));
      this.tufts.setMatrixAt(i, matrix);
    });
    this.tufts.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.plane.geometry.dispose();
    this.plane.material.dispose();
    this.tufts.geometry.dispose();
    this.tufts.material.dispose();
    this.tufts.dispose();
  }
}

/** Soft dark spot that replaces real shadows in performance mode. */
export function createBlobShadow(): Mesh<CircleGeometry, MeshBasicMaterial> {
  const segments = 24;
  const geometry = new CircleGeometry(1, segments);
  const colors: number[] = [];
  const dark = new Color(0x1c2612);
  for (let i = 0; i < segments + 2; i++) colors.push(dark.r, dark.g, dark.b, i === 0 ? 0.62 : 0);
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 4));
  const blob = new Mesh(geometry, new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2;
  blob.position.set(0, 0.01, 0.2);
  blob.scale.set(1.5, 2.7, 1);
  return blob;
}
