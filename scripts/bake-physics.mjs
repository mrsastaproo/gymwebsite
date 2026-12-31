import fs from "node:fs";
import path from "node:path";
import RAPIER from "@dimforge/rapier3d-compat";

/**
 * Offline Rapier 3D physics baker.
 * Runs ONLY in dev (`node scripts/bake-physics.mjs`) and writes compact keyframes
 * to `public/data/baked-weights.json`. The live site NEVER imports Rapier.
 */
async function bake() {
  await RAPIER.init();

  const gravity = { x: 0.0, y: -14.0, z: 0.0 };
  const world = new RAPIER.World(gravity);

  // Platform top surface sits at y = 0.08, centered around (0, 0, -9.2)
  const PLATFORM_Y = 0.08;
  const STAGE_Z = -9.2;

  const floorBody = world.createRigidBody(
    RAPIER.RigidBodyDesc.fixed().setTranslation(0, -0.25, STAGE_Z)
  );
  world.createCollider(
    RAPIER.ColliderDesc.cuboid(10, 0.25, 10)
      .setFriction(0.85)
      .setRestitution(0.08),
    floorBody
  );

  const platformBody = world.createRigidBody(
    RAPIER.RigidBodyDesc.fixed().setTranslation(0, PLATFORM_Y / 2, STAGE_Z)
  );
  world.createCollider(
    RAPIER.ColliderDesc.cuboid(4.2, PLATFORM_Y / 2, 2.8)
      .setFriction(0.9)
      .setRestitution(0.06),
    platformBody
  );

  // 10 staged equipment pieces: 6 Olympic plates + 4 hex dumbbells
  const bodySpecs = [
    // Left stack (3 Olympic plates stacking vertically)
    {
      id: "plate-25-l",
      kind: "plate",
      label: "25 KG",
      radius: 0.72,
      thickness: 0.16,
      accentTrim: false,
      startDelay: 0.05,
      pos: [-1.45, 4.4, STAGE_Z - 0.15],
      rot: [0.06, 0.2, 0.05],
      density: 2.2,
    },
    {
      id: "plate-20-l",
      kind: "plate",
      label: "20 KG",
      radius: 0.64,
      thickness: 0.15,
      accentTrim: true,
      startDelay: 0.55,
      pos: [-1.42, 4.9, STAGE_Z - 0.12],
      rot: [-0.08, 0.8, 0.07],
      density: 2.0,
    },
    {
      id: "plate-15-l",
      kind: "plate",
      label: "15 KG",
      radius: 0.56,
      thickness: 0.13,
      accentTrim: false,
      startDelay: 1.05,
      pos: [-1.48, 5.2, STAGE_Z - 0.18],
      rot: [0.05, -0.4, -0.06],
      density: 1.7,
    },
    // Right stack (2 Olympic plates + hero accent plate)
    {
      id: "plate-25-r",
      kind: "plate",
      label: "25 KG",
      radius: 0.72,
      thickness: 0.16,
      accentTrim: false,
      startDelay: 0.28,
      pos: [1.45, 4.5, STAGE_Z - 0.25],
      rot: [-0.05, 0.3, -0.04],
      density: 2.2,
    },
    {
      id: "plate-10-r",
      kind: "plate",
      label: "10 KG",
      radius: 0.54,
      thickness: 0.12,
      accentTrim: false,
      startDelay: 0.85,
      pos: [1.42, 5.1, STAGE_Z - 0.22],
      rot: [0.08, 1.1, 0.05],
      density: 1.5,
    },
    {
      id: "plate-accent-c",
      kind: "plate",
      label: "20 KG",
      radius: 0.66,
      thickness: 0.15,
      accentTrim: true,
      startDelay: 1.38,
      pos: [0.0, 5.4, STAGE_Z - 0.35],
      rot: [0.12, 0.1, -0.08],
      density: 2.1,
    },
    // Front row hex dumbbells (using crisp compound hex-head + bar boxes)
    {
      id: "dumbbell-a",
      kind: "dumbbell",
      label: "30 KG",
      scale: 1.12,
      accentTrim: true,
      startDelay: 0.42,
      pos: [-0.95, 4.6, STAGE_Z + 1.05],
      rot: [0.08, 0.38, 0.12],
      density: 2.0,
    },
    {
      id: "dumbbell-b",
      kind: "dumbbell",
      label: "25 KG",
      scale: 1.02,
      accentTrim: false,
      startDelay: 0.72,
      pos: [0.95, 4.7, STAGE_Z + 1.02],
      rot: [-0.1, -0.44, 0.08],
      density: 1.85,
    },
    {
      id: "dumbbell-c",
      kind: "dumbbell",
      label: "20 KG",
      scale: 0.94,
      accentTrim: false,
      startDelay: 1.18,
      pos: [0.02, 5.15, STAGE_Z + 1.25],
      rot: [0.05, 0.14, -0.09],
      density: 1.7,
    },
    {
      id: "dumbbell-d",
      kind: "dumbbell",
      label: "15 KG",
      scale: 0.88,
      accentTrim: true,
      startDelay: 1.62,
      pos: [-0.02, 5.5, STAGE_Z - 0.35],
      rot: [-0.06, 0.62, 0.05],
      density: 1.6,
    },
  ];

  // Helper: Euler XYZ -> quaternion
  function eulerToQuat(rx, ry, rz) {
    const c1 = Math.cos(rx / 2);
    const c2 = Math.cos(ry / 2);
    const c3 = Math.cos(rz / 2);
    const s1 = Math.sin(rx / 2);
    const s2 = Math.sin(ry / 2);
    const s3 = Math.sin(rz / 2);
    return {
      x: s1 * c2 * c3 + c1 * s2 * s3,
      y: c1 * s2 * c3 - s1 * c2 * s3,
      z: c1 * c2 * s3 + s1 * s2 * c3,
      w: c1 * c2 * c3 - s1 * s2 * s3,
    };
  }

  const bodies = bodySpecs.map((spec) => {
    const q = eulerToQuat(spec.rot[0], spec.rot[1], spec.rot[2]);
    const rbDesc = RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(spec.pos[0], spec.pos[1], spec.pos[2])
      .setRotation(q)
      .setLinearDamping(0.35)
      .setAngularDamping(0.85)
      .setGravityScale(0.0); // hold airborne until startDelay elapses

    const rb = world.createRigidBody(rbDesc);

    if (spec.kind === "plate") {
      world.createCollider(
        RAPIER.ColliderDesc.cylinder(spec.thickness / 2, spec.radius)
          .setFriction(0.92)
          .setRestitution(0.08)
          .setDensity(spec.density),
        rb
      );
    } else {
      // Flat-bottom hex-head bounding representation so dumbbells settle cleanly
      const s = spec.scale;
      world.createCollider(
        RAPIER.ColliderDesc.cuboid(0.48 * s, 0.16 * s, 0.16 * s)
          .setFriction(0.9)
          .setRestitution(0.06)
          .setDensity(spec.density),
        rb
      );
    }

    return {
      spec,
      rb,
      released: false,
      prevVy: 0,
      impactRecorded: false,
      frames: [],
    };
  });

  const FPS = 60;
  const DT = 1 / FPS;
  const DURATION = 3.2; // seconds of simulation
  const TOTAL_STEPS = Math.floor(DURATION * FPS);
  const SAMPLE_EVERY = 2; // record 30fps keyframes (97 samples)

  const round = (n) => Math.round(n * 1000) / 1000;
  const impacts = [];

  // Record initial state at t=0
  for (const item of bodies) {
    const t = item.rb.translation();
    const r = item.rb.rotation();
    item.frames.push([
      round(t.x),
      round(t.y),
      round(t.z),
      round(r.x),
      round(r.y),
      round(r.z),
      round(r.w),
    ]);
  }

  for (let step = 1; step <= TOTAL_STEPS; step++) {
    const time = step * DT;

    for (const item of bodies) {
      if (!item.released && time >= item.spec.startDelay) {
        item.released = true;
        item.rb.setGravityScale(1.0, true);
        item.rb.setLinvel({ x: 0, y: -1.6, z: 0 }, true);
      }
    }

    world.step();

    for (const item of bodies) {
      const linvel = item.rb.linvel();
      const tr = item.rb.translation();

      // Detect first hard downward-to-stop impact
      if (
        item.released &&
        !item.impactRecorded &&
        item.prevVy < -3.2 &&
        linvel.y > -1.2 &&
        tr.y < 1.25
      ) {
        item.impactRecorded = true;
        impacts.push({
          bodyId: item.spec.id,
          t: round(time / DURATION),
          x: round(tr.x),
          y: round(Math.max(PLATFORM_Y + 0.02, tr.y - 0.12)),
          z: round(tr.z),
          strength: round(Math.min(1, Math.abs(item.prevVy) / 10)),
        });
      }
      item.prevVy = linvel.y;

      if (step % SAMPLE_EVERY === 0 || step === TOTAL_STEPS) {
        const r = item.rb.rotation();
        item.frames.push([
          round(tr.x),
          round(tr.y),
          round(tr.z),
          round(r.x),
          round(r.y),
          round(r.z),
          round(r.w),
        ]);
      }
    }
  }

  const output = {
    version: 1,
    stageZ: STAGE_Z,
    platformY: PLATFORM_Y,
    durationSec: DURATION,
    sampleCount: bodies[0].frames.length,
    impacts: impacts.sort((a, b) => a.t - b.t),
    bodies: bodies.map(({ spec, frames }) => ({
      id: spec.id,
      kind: spec.kind,
      label: spec.label,
      radius: spec.radius ?? null,
      thickness: spec.thickness ?? null,
      scale: spec.scale ?? null,
      accentTrim: spec.accentTrim,
      // Flat packed array: [x,y,z,qx,qy,qz,qw, ...] for smallest JSON footprint
      k: frames.flat(),
    })),
  };

  const outDir = path.join(process.cwd(), "public", "data");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "baked-weights.json");
  const json = JSON.stringify(output);
  fs.writeFileSync(outPath, json);

  const kb = (Buffer.byteLength(json) / 1024).toFixed(1);
  console.log(
    `Baked ${bodies.length} bodies × ${output.sampleCount} samples, ${output.impacts.length} impacts -> ${outPath} (${kb} KB raw)`
  );
  for (const b of bodies) {
    const last = b.frames[b.frames.length - 1];
    console.log(`  ${b.spec.id}: rest=(${last[0]}, ${last[1]}, ${last[2]})`);
  }
  console.log("  impacts:", output.impacts);
}

bake().catch((err) => {
  console.error(err);
  process.exit(1);
});
