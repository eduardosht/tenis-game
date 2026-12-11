import { expect, test, type Page } from "@playwright/test";
import { trainingDefaults } from "@tennis-duel/game-config";
import type { TrainingTestSnapshot } from "../src/game/training-test-api";

type TrainingSnapshot = TrainingTestSnapshot;

async function readTrainingSnapshot(page: Page): Promise<TrainingSnapshot | null> {
  return page.evaluate(() => {
    const testWindow = window as typeof window & {
      __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
    };
    return testWindow.__TENNIS_TRAINING_TEST__?.snapshot() ?? null;
  });
}

async function assertCharacterVisible(page: Page) {
  await expect
    .poll(async () => (await readTrainingSnapshot(page))?.characterVisual.visible)
    .toBe(true);

  const characterVisual = (await readTrainingSnapshot(page))?.characterVisual;
  expect(characterVisual?.visibleMeshCount).toBeGreaterThanOrEqual(8);
  expect(characterVisual?.intersectsViewport).toBe(true);
  expect(characterVisual?.projectedWidth).toBeGreaterThan(0.05);
  expect(characterVisual?.projectedHeight).toBeGreaterThan(0.05);
  const mascot = (await readTrainingSnapshot(page))?.mascotParts;
  expect(mascot?.beanBodyVisible).toBe(true);
  expect(mascot?.faceRimVisible).toBe(true);
  expect(mascot?.facePanelVisible).toBe(true);
  expect(mascot?.visibleEyeCount).toBe(2);
  expect(mascot?.gripPalmVisible).toBe(true);
  expect(mascot?.visibleGripFingerCount).toBe(5);
}

test("training countdown, WASD movement, launcher and physics stay active", async ({ page }) => {
  const uncaughtErrors: string[] = [];
  const consoleErrors: string[] = [];
  const failedResponses: string[] = [];
  page.on("pageerror", (error) => uncaughtErrors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400) failedResponses.push(`${response.status()} ${response.url()}`);
  });
  page.on("console", (message) => {
    if (message.type() === "error") {
      const location = message.location();
      consoleErrors.push(`${message.text()} (${location.url}:${location.lineNumber})`);
    }
  });

  await page.goto("/?e2e=1");
  await page.getByRole("button", { name: /Entrar no treino/i }).click();
  await expect
    .poll(async () => (await readTrainingSnapshot(page))?.animationSettingsAvailable)
    .toBe(true);
  await expect
    .poll(async () => readTrainingSnapshot(page))
    .toMatchObject({ status: "ready", error: null });
  await assertCharacterVisible(page);
  await expect(page.locator(".training-title")).toContainText("Simulação ativa");

  const countdown = page.locator(".countdown-overlay");
  await expect(countdown).toBeVisible();
  await expect(countdown).toBeHidden({ timeout: 8_000 });

  await expect
    .poll(async () => readTrainingSnapshot(page))
    .toMatchObject({ status: "ready", error: null });
  const initial = await readTrainingSnapshot(page);
  expect(initial?.player).not.toBeNull();
  expect(initial?.renderedPlayer).not.toBeNull();
  expect(initial?.racketPose).not.toBeNull();
  expect(initial?.playerRootRotationY).toBeLessThan(-0.2);
  expect(initial?.camera?.position.y).toBeGreaterThan(10);
  expect(initial?.camera?.position.z).toBeGreaterThan(initial?.player?.z ?? 0);
  expect(initial?.camera?.target.z).toBeLessThan((initial?.player?.z ?? 0) - 3);
  expect(initial?.camera?.courtCornersVisible).toBe(true);
  if (!initial?.player || !initial.renderedPlayer || !initial.racketPose) {
    throw new Error("A cena não publicou as posições iniciais do jogador e da raquete.");
  }
  expect(initial.racketVisual?.visible).toBe(true);
  expect(initial.racketVisual?.meshCount).toBeGreaterThanOrEqual(6);
  expect(initial.racketVisual?.lineSegmentCount).toBeGreaterThan(0);
  expect(initial.racketVisual?.dimensions?.x).toBeGreaterThan(0.5);
  expect(initial.racketVisual?.dimensions?.y).toBeGreaterThan(1.2);
  expect(initial.racketGripDistance).toBeLessThan(0.001);
  expect(initial.characterMotion.rightElbowPosition).not.toBeNull();

  await expect
    .poll(async () => (await readTrainingSnapshot(page))?.ballsLaunched ?? 0)
    .toBeGreaterThan(0);
  await expect
    .poll(async () => (await readTrainingSnapshot(page))?.ballTrailPointCount ?? 0)
    .toBeGreaterThanOrEqual(4);
  await expect.poll(async () => (await readTrainingSnapshot(page))?.landing).not.toBeNull();
  await expect
    .poll(async () => (await readTrainingSnapshot(page))?.landingMarkerVisible)
    .toBe(true);
  await assertCharacterVisible(page);
  const landing = (await readTrainingSnapshot(page))?.landing;
  expect(landing?.z).toBeGreaterThan(0.7);
  expect(landing?.z).toBeLessThan(trainingDefaults.court.length / 2);
  expect(Math.abs(landing?.x ?? 99)).toBeLessThan(trainingDefaults.court.singlesWidth / 2);

  const canvas = page.locator("canvas");
  const canvasBounds = await canvas.boundingBox();
  if (!canvasBounds) throw new Error("A tela 3D do treino não está visível.");
  await page.mouse.move(
    canvasBounds.x + canvasBounds.width / 2,
    canvasBounds.y + canvasBounds.height * 0.72,
  );
  await page.mouse.down();
  await expect.poll(async () => (await readTrainingSnapshot(page))?.charging).toBe(true);
  const forceMeter = page.getByRole("progressbar", { name: "Força do golpe" });
  await expect(forceMeter).toBeVisible();
  await assertCharacterVisible(page);
  await page.waitForTimeout(300);
  await expect
    .poll(async () => Number(await forceMeter.getAttribute("aria-valuenow")))
    .toBeGreaterThan(20);
  expect(await forceMeter.locator("[data-charge-value], [data-charge-label]").count()).toBe(0);
  await expect(forceMeter).toHaveText("");
  const charged = await readTrainingSnapshot(page);
  expect(charged?.racketGripDistance).toBeLessThan(0.001);
  expect(charged?.characterMotion.rightElbowPosition).not.toBeNull();
  expect(
    Math.hypot(
      (charged?.characterMotion.rightElbowPosition?.x ?? 0) -
        (initial.characterMotion.rightElbowPosition?.x ?? 0),
      (charged?.characterMotion.rightElbowPosition?.y ?? 0) -
        (initial.characterMotion.rightElbowPosition?.y ?? 0),
      (charged?.characterMotion.rightElbowPosition?.z ?? 0) -
        (initial.characterMotion.rightElbowPosition?.z ?? 0),
    ),
  ).toBeGreaterThan(0.02);
  expect(
    Math.hypot(
      (charged?.racketPose?.x ?? 0) - initial.racketPose.x,
      (charged?.racketPose?.y ?? 0) - initial.racketPose.y,
      (charged?.racketPose?.z ?? 0) - initial.racketPose.z,
    ),
  ).toBeGreaterThan(0.08);
  expect(charged?.characterMotion.racketLocalPosition?.x).toBeGreaterThan(
    (initial.characterMotion.racketLocalPosition?.x ?? 0) + 0.05,
  );
  expect(charged?.characterMotion.racketLocalPosition?.z).toBeGreaterThan(
    (initial.characterMotion.racketLocalPosition?.z ?? 0) + 0.04,
  );
  await page.mouse.up();
  await expect.poll(async () => (await readTrainingSnapshot(page))?.charging).toBe(false);
  await expect(forceMeter).toBeHidden();
  await page.waitForFunction(
    () => {
      const testWindow = window as typeof window & {
        __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
      };
      const snapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot();
      return (snapshot?.swing?.elapsed ?? 0) > 0.04 &&
        (snapshot?.characterMotion.torsoRotationY ?? 0) > 0;
    },
    undefined,
    { polling: "raf", timeout: 2_000 },
  );
  const activeSwing = await readTrainingSnapshot(page);
  expect(activeSwing?.swing?.kind).toBe("regular");
  expect(activeSwing?.racketGripDistance).toBeLessThan(0.001);
  expect(activeSwing?.characterMotion.torsoRotationY).toBeGreaterThan(0);
  expect(activeSwing?.characterMotion.torsoPositionX).toBeGreaterThan(0.04);
  await assertCharacterVisible(page);

  await page.mouse.down();
  await expect.poll(async () => (await readTrainingSnapshot(page))?.charging).toBe(false);
  await page.mouse.up();
  await expect.poll(async () => (await readTrainingSnapshot(page))?.swing).toBeNull();

  const launcherSpeedControl = page.locator(".range-control input");
  await launcherSpeedControl.focus();
  await expect(launcherSpeedControl).toBeFocused();
  const speedBeforeArrowKey = Number(await launcherSpeedControl.inputValue());
  await page.keyboard.press("ArrowRight");
  expect(Number(await launcherSpeedControl.inputValue())).toBeGreaterThan(speedBeforeArrowKey);

  await page.keyboard.down("w");
  let afterMovement: TrainingSnapshot | null = null;
  try {
    await page.waitForFunction(
      (initialZ) => {
        const testWindow = window as typeof window & {
          __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
        };
        const snapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot();
        return snapshot?.status === "error" ||
          (snapshot?.renderedPlayer?.z ?? initialZ) < initialZ - 0.2;
      },
      initial.renderedPlayer.z,
      { timeout: 5_000 },
    );
    afterMovement = await readTrainingSnapshot(page);
    expect(afterMovement, afterMovement?.error ?? "W não alterou a posição do jogador.").toMatchObject({
      status: "ready",
      error: null,
    });
    expect(afterMovement?.player?.z).toBeLessThan(initial.player.z - 0.2);
    expect(afterMovement?.renderedPlayer?.z).toBeLessThan(initial.renderedPlayer.z - 0.2);
    expect(afterMovement?.camera?.position.x).toBeCloseTo(initial.camera!.position.x);
    expect(afterMovement?.camera?.position.y).toBeCloseTo(initial.camera!.position.y);
    expect(afterMovement?.camera?.position.z).toBeCloseTo(initial.camera!.position.z);
    expect(afterMovement?.camera?.target.x).toBeCloseTo(initial.camera!.target.x);
    expect(afterMovement?.camera?.target.z).toBeCloseTo(initial.camera!.target.z);
    await assertCharacterVisible(page);
    await expect
      .poll(async () =>
        Math.abs((await readTrainingSnapshot(page))?.characterMotion.leftLegRotationX ?? 0),
      )
      .toBeGreaterThan(0.1);
    const animatedStride = await readTrainingSnapshot(page);
    expect(
      (animatedStride?.characterMotion.leftLegRotationX ?? 0) *
        (animatedStride?.characterMotion.rightLegRotationX ?? 0),
    ).toBeLessThan(0);
    expect(animatedStride?.characterMotion.torsoRotationX).toBeLessThan(0);
    const beforeBackpedal = await readTrainingSnapshot(page);
    await page.keyboard.up("w");
    await page.keyboard.down("s");
    const backpedalStart = await readTrainingSnapshot(page);
    try {
      await page.waitForFunction(
        (initialZ) => {
          const testWindow = window as typeof window & {
            __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
          };
          const snapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot();
          return (snapshot?.renderedPlayer?.z ?? initialZ) > initialZ + 0.2;
        },
        beforeBackpedal?.renderedPlayer?.z ?? initial.renderedPlayer.z,
        { timeout: 5_000 },
      );
      const backpedaling = await readTrainingSnapshot(page);
      expect(backpedaling?.playerRootRotationY).toBeCloseTo(
        backpedalStart?.playerRootRotationY ?? 0,
        2,
      );
      expect(backpedaling?.characterMotion.torsoRotationX).toBeGreaterThan(0.03);
      await assertCharacterVisible(page);
    } finally {
      await page.keyboard.up("s");
    }
  } finally {
    await page.keyboard.up("w");
  }

  await expect
    .poll(async () => (await readTrainingSnapshot(page))?.keys)
    .not.toContain("KeyW");
  const afterRelease = await readTrainingSnapshot(page);
  await page.waitForTimeout(150);
  const afterReleaseSettled = await readTrainingSnapshot(page);
  expect(afterReleaseSettled?.player?.z).toBe(afterRelease?.player?.z);
  expect(afterReleaseSettled?.renderedPlayer?.z).toBe(afterRelease?.renderedPlayer?.z);

  await page.keyboard.down("d");
  try {
    await page.waitForFunction(
      (initialX) => {
        const testWindow = window as typeof window & {
          __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
        };
        return (testWindow.__TENNIS_TRAINING_TEST__?.snapshot().renderedPlayer?.x ?? initialX) >
          initialX + 0.2;
      },
      initial.renderedPlayer.x,
      { timeout: 5_000 },
    );
    await expect
      .poll(async () => {
        const motion = (await readTrainingSnapshot(page))?.characterMotion;
        return Math.abs((motion?.leftLegRotationZ ?? -0.12) + 0.12) +
          Math.abs((motion?.rightLegRotationZ ?? 0.12) - 0.12);
      })
      .toBeGreaterThan(0.25);
    await expect
      .poll(async () => (await readTrainingSnapshot(page))?.playerRootRotationY ?? 0)
      .toBeCloseTo(-0.48, 1);
    await expect
      .poll(async () => Math.abs((await readTrainingSnapshot(page))?.characterMotion.leftKneeRotationX ?? 0))
      .toBeGreaterThan(0.1);
    const movingRight = await readTrainingSnapshot(page);
    expect(
      ((movingRight?.characterMotion.leftLegRotationZ ?? -0.12) + 0.12) *
        ((movingRight?.characterMotion.rightLegRotationZ ?? 0.12) - 0.12),
    ).toBeLessThan(0);
    expect(movingRight?.characterMotion.torsoRotationZ).toBeLessThan(-0.03);
    expect(movingRight?.playerRootRotationY).toBeCloseTo(-0.48, 1);
    expect(movingRight?.characterMotion.leftKneeRotationX).toBeGreaterThan(0.05);
    expect(movingRight?.characterMotion.rightKneeRotationX).toBeGreaterThan(0.05);
    expect(movingRight?.characterMotion.leftElbowRotationX).toBeGreaterThan(0.2);
    expect(
      Math.abs((movingRight?.characterMotion.leftArmRotationZ ?? -0.45) + 0.45),
    ).toBeGreaterThan(0.01);
    await assertCharacterVisible(page);
  } finally {
    await page.keyboard.up("d");
  }

  const beforeLeftShuffle = await readTrainingSnapshot(page);
  await page.keyboard.down("a");
  try {
    await page.waitForFunction(
      (initialX) => {
        const testWindow = window as typeof window & {
          __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
        };
        return (testWindow.__TENNIS_TRAINING_TEST__?.snapshot().renderedPlayer?.x ?? initialX) <
          initialX - 0.2;
      },
      beforeLeftShuffle?.renderedPlayer?.x ?? initial.renderedPlayer.x,
      { timeout: 5_000 },
    );
    await expect
      .poll(async () => (await readTrainingSnapshot(page))?.characterMotion.torsoRotationZ ?? 0)
      .toBeGreaterThan(0.03);
    await expect
      .poll(async () => (await readTrainingSnapshot(page))?.playerRootRotationY ?? 0)
      .toBeCloseTo(-0.48, 1);
    const movingLeft = await readTrainingSnapshot(page);
    expect(movingLeft?.playerRootRotationY).toBeCloseTo(-0.48, 1);
    expect(movingLeft?.racketGripDistance).toBeLessThan(0.001);
    expect(
      ((movingLeft?.characterMotion.leftLegRotationZ ?? -0.12) + 0.12) *
        ((movingLeft?.characterMotion.rightLegRotationZ ?? 0.12) - 0.12),
    ).toBeLessThan(0);
    await assertCharacterVisible(page);
  } finally {
    await page.keyboard.up("a");
  }

  const afterLaunch = await readTrainingSnapshot(page);
  expect(afterLaunch, afterLaunch?.error ?? "O lançador não disparou uma bola.").toMatchObject({
    status: "ready",
  });
  expect(afterLaunch?.ballsLaunched).toBeGreaterThan(0);
  await assertCharacterVisible(page);

  await expect(page.locator(".training-score div").first().locator("strong")).not.toHaveText("0", {
    timeout: 7_000,
  });
  await expect(page.locator(".training-error")).toHaveCount(0);
  expect(await readTrainingSnapshot(page)).toMatchObject({ status: "ready", error: null });
  expect(uncaughtErrors).toEqual([]);
  expect(failedResponses).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test("a timed training return clears the net into the opponent's half", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/?e2e=1");
  await page.getByRole("button", { name: /Entrar no treino/i }).click();
  await expect
    .poll(async () => readTrainingSnapshot(page))
    .toMatchObject({ status: "ready", error: null });
  await expect(page.locator(".countdown-overlay")).toBeHidden({ timeout: 8_000 });
  await page.waitForFunction(
    () => {
      const testWindow = window as typeof window & {
        __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
      };
      const ball = testWindow.__TENNIS_TRAINING_TEST__?.snapshot().ball;
      return ball !== null && ball !== undefined && ball.z >= 4 && ball.z <= 4.4;
    },
    undefined,
    { polling: "raf", timeout: 6_000 },
  );

  const canvas = page.locator("canvas");
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error("A quadra 3D não está visível.");
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height * 0.72);
  await page.mouse.down();
  await page.waitForTimeout(50);
  await page.mouse.up();
  await expect
    .poll(async () => (await readTrainingSnapshot(page))?.hits ?? 0, { timeout: 3_000 })
    .toBeGreaterThan(0);
  await page.waitForFunction(
    () => {
      const testWindow = window as typeof window & {
        __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
      };
      const snapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot();
      return snapshot?.ball !== null && snapshot?.ball !== undefined && snapshot.ball.z < 0;
    },
    undefined,
    { polling: "raf", timeout: 3_000 },
  );

  const returnedBall = await readTrainingSnapshot(page);
  await assertCharacterVisible(page);
  expect(returnedBall?.ballVelocity?.z).toBeLessThan(0);
  expect(returnedBall?.ball?.y).toBeGreaterThan(
    trainingDefaults.court.netHeight + trainingDefaults.ball.radius,
  );
  expect(pageErrors).toEqual([]);
});

test("right click prepares a high smash and returns the ball with extra power", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/?e2e=1");
  await page.getByRole("button", { name: /Entrar no treino/i }).click();
  await expect
    .poll(async () => readTrainingSnapshot(page))
    .toMatchObject({ status: "ready", error: null });
  await expect(page.locator(".countdown-overlay")).toBeHidden({ timeout: 8_000 });
  await page.waitForFunction(
    () => {
      const testWindow = window as typeof window & {
        __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
      };
      const ball = testWindow.__TENNIS_TRAINING_TEST__?.snapshot().ball;
      return ball !== null && ball !== undefined && ball.z >= 4 && ball.z <= 4.4;
    },
    undefined,
    { polling: "raf", timeout: 6_000 },
  );

  const canvas = page.locator("canvas");
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error("A quadra 3D não está visível.");
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height * 0.72);
  const infiniteStamina = page.getByRole("checkbox", { name: /Stamina infinita/ });
  await infiniteStamina.uncheck();
  const initial = await readTrainingSnapshot(page);
  await page.mouse.down({ button: "right" });
  await expect.poll(async () => (await readTrainingSnapshot(page))?.chargeKind).toBe("smash");
  await expect
    .poll(async () => (await readTrainingSnapshot(page))?.chargeRatio ?? 0)
    .toBeGreaterThan(0.3);
  const forceMeter = page.getByRole("progressbar", { name: "Força do golpe" });
  await expect(forceMeter).toBeVisible();
  await expect(forceMeter).toHaveAttribute("aria-valuetext", /% de carga/);
  await expect(forceMeter).toHaveText("");
  await expect
    .poll(async () => Number(await forceMeter.getAttribute("aria-valuenow")))
    .toBeGreaterThan(30);
  const chargedPreparation = await readTrainingSnapshot(page);
  expect(chargedPreparation?.charging).toBe(true);
  expect(chargedPreparation?.characterMotion.racketLocalPosition?.y).toBeGreaterThan(
    (initial?.characterMotion.racketLocalPosition?.y ?? 0) + 0.2,
  );
  expect(chargedPreparation?.racketGripDistance).toBeLessThan(0.001);
  await assertCharacterVisible(page);
  await page.mouse.up({ button: "right" });
  await expect(forceMeter).toBeHidden();
  await expect.poll(async () => (await readTrainingSnapshot(page))?.swing?.kind).toBe("smash");
  const contactTracePromise = page.evaluate(() => new Promise((resolve) => {
    const trace: Array<Record<string, unknown>> = [];
    const testWindow = window as typeof window & {
      __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
    };
    const sample = () => {
      const snapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot();
      if (!snapshot) {
        resolve(trace);
        return;
      }
      if (snapshot.swing?.kind === "smash") {
        trace.push({
          elapsed: snapshot.swing.elapsed,
          target: snapshot.swing.contactTargetWorld,
          ball: snapshot.ball,
          racket: snapshot.racketPose,
        });
      }
      if (snapshot.hits + snapshot.errors > 0 || snapshot.swing === null) {
        resolve(trace);
        return;
      }
      window.requestAnimationFrame(sample);
    };
    sample();
  }));
  await expect
    .poll(async () => (await readTrainingSnapshot(page))?.swing?.elapsed ?? 0)
    .toBeGreaterThan(0.02);
  const preparation = await readTrainingSnapshot(page);
  await assertCharacterVisible(page);
  expect(preparation?.swing?.chargeRatio).toBeCloseTo(
    chargedPreparation?.chargeRatio ?? 0,
    1,
  );
  expect(preparation?.characterMotion.racketLocalPosition?.y).toBeGreaterThan(
    (initial?.characterMotion.racketLocalPosition?.y ?? 0) + 0.2,
  );

  await expect.poll(async () => {
    const snapshot = await readTrainingSnapshot(page);
    return (snapshot?.hits ?? 0) + (snapshot?.errors ?? 0);
  }, {
    timeout: 3_000,
  }).toBeGreaterThan(0);
  const returned = await readTrainingSnapshot(page);
  if ((returned?.hits ?? 0) === 0) {
    const contactTrace = await contactTracePromise;
    throw new Error(`Smash nao conseguiu devolver a bola: ${JSON.stringify({ returned, contactTrace })}`);
  }
  expect(returned?.errors).toBe(0);
  expect(
    (initial?.playerMotion?.stamina ?? 100) - (returned?.playerMotion?.stamina ?? 100),
  ).toBeGreaterThanOrEqual(38);
  const speed = Math.hypot(
    returned?.ballVelocity?.x ?? 0,
    returned?.ballVelocity?.y ?? 0,
    returned?.ballVelocity?.z ?? 0,
  );
  expect(speed).toBeGreaterThan(trainingDefaults.ball.initialSpeed * 1.1);
  expect(speed).toBeLessThanOrEqual(
    trainingDefaults.ball.initialSpeed * trainingDefaults.ball.maxSpeedMultiplier + 0.01,
  );
  await page.waitForFunction(
    () => {
      const testWindow = window as typeof window & {
        __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
      };
      const snapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot();
      return snapshot?.ball !== null && snapshot?.ball !== undefined && snapshot.ball.z < 0;
    },
    undefined,
    { polling: "raf", timeout: 3_000 },
  );
  expect(pageErrors).toEqual([]);
});

test("Space jumps and F automatically plays a low dive shot with stamina and recovery", async ({ page }) => {
  await page.goto("/?e2e=1");
  await page.getByRole("button", { name: /Entrar no treino/i }).click();
  await expect
    .poll(async () => readTrainingSnapshot(page))
    .toMatchObject({ status: "ready", error: null });
  await expect(page.locator(".countdown-overlay")).toBeHidden({ timeout: 8_000 });
  await page.locator(".toggle-control input").uncheck();
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

  await page.keyboard.press("Space");
  await page.waitForFunction(
    () => {
      const testWindow = window as typeof window & {
        __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
      };
      const motion = testWindow.__TENNIS_TRAINING_TEST__?.snapshot().playerMotion;
      return motion?.phase === "jumping" && motion.height > 0.2;
    },
    undefined,
    { polling: "raf", timeout: 1_000 },
  );
  const airborne = await readTrainingSnapshot(page);
  expect(airborne?.playerMotion?.stamina).toBeLessThan(100);
  expect(airborne?.racketGripDistance).toBeLessThan(0.001);
  await assertCharacterVisible(page);
  await expect
    .poll(async () => (await readTrainingSnapshot(page))?.playerMotion?.phase)
    .toBe("grounded");

  await page.waitForFunction(
    (maxContactHeight) => {
      const testWindow = window as typeof window & {
        __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
      };
      const snapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot();
      return snapshot?.ball !== null &&
        snapshot?.ball !== undefined &&
        snapshot.ball.y <= maxContactHeight &&
        snapshot.ball.y > 0.03 &&
        snapshot.ball.z > 5.5 &&
        snapshot.ball.z < 9.2 &&
        (snapshot.ballVelocity?.y ?? 0) < 0;
    },
    trainingDefaults.player.dive.maxContactHeightMeters,
    { polling: "raf", timeout: 12_000 },
  );

  const beforeDive = await readTrainingSnapshot(page);
  await page.keyboard.down("w");
  await page.keyboard.press("f");
  await expect
    .poll(async () => (await readTrainingSnapshot(page))?.playerMotion?.phase)
    .toBe("diving");
  await expect.poll(async () => (await readTrainingSnapshot(page))?.swing?.kind).toBe("dive");
  await page.waitForTimeout(130);
  const movingDive = await readTrainingSnapshot(page);
  expect(movingDive?.player?.z).toBeLessThan((beforeDive?.player?.z ?? 0) - 0.2);
  expect(movingDive?.playerRootRotationX).toBeLessThan(-0.2);
  expect(movingDive?.racketGripDistance).toBeLessThan(0.001);
  await assertCharacterVisible(page);
  await expect
    .poll(async () => (await readTrainingSnapshot(page))?.hits ?? 0, { timeout: 1_200 })
    .toBeGreaterThan(beforeDive?.hits ?? 0);
  await page.keyboard.up("w");
  await expect
    .poll(async () => (await readTrainingSnapshot(page))?.playerMotion?.phase)
    .toBe("recovering");
  const recoveryPosition = await readTrainingSnapshot(page);
  expect(recoveryPosition?.racketGripDistance).toBeLessThan(0.001);
  await assertCharacterVisible(page);
  await page.waitForTimeout(100);
  expect((await readTrainingSnapshot(page))?.player?.z).toBe(recoveryPosition?.player?.z);
  expect(recoveryPosition?.playerMotion?.stamina).toBeLessThan(
    beforeDive?.playerMotion?.stamina ?? 100,
  );
  await expect
    .poll(async () => (await readTrainingSnapshot(page))?.playerMotion?.phase)
    .toBe("grounded");
});
