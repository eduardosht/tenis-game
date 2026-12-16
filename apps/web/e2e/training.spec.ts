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
  expect(mascot?.headbandVisible).toBe(true);
  expect(mascot?.visibleShoeCount).toBe(2);
  expect(mascot?.visibleEyeCount).toBe(2);
  expect(mascot?.gripPalmVisible).toBe(true);
  expect(mascot?.visibleGripFingerCount).toBe(5);
}

test("desktop training HUD controls do not overlap the settings panel", async ({ page }) => {
  for (const viewport of [{ width: 1366, height: 768 }, { width: 1920, height: 1080 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await page.getByRole("button", { name: /Treino/i }).click();
    await expect(page.locator(".training-panel")).toBeVisible();
    await expect(page.locator(".training-controls")).toBeVisible();

    const controls = await page.locator(".training-controls").boundingBox();
    const panel = await page.locator(".training-panel").boundingBox();
    const stamina = await page.locator(".stamina-hud").boundingBox();
    expect(controls).not.toBeNull();
    expect(panel).not.toBeNull();
    expect(stamina).not.toBeNull();
    if (!controls || !panel || !stamina) throw new Error("Training HUD elements are missing.");

    const overlaps = (
      first: { x: number; y: number; width: number; height: number },
      second: { x: number; y: number; width: number; height: number },
    ) =>
      first.x < second.x + second.width && first.x + first.width > second.x &&
      first.y < second.y + second.height && first.y + first.height > second.y;
    expect(overlaps(controls, panel)).toBe(false);
    expect(overlaps(controls, stamina)).toBe(false);
    expect(controls.x).toBeGreaterThanOrEqual(0);
    expect(controls.y + controls.height).toBeLessThanOrEqual(viewport.height);
    await page.getByRole("button", { name: /Menu/i }).click();
  }
});

test("robot training mode starts from the opponent side and shows the robot", async ({ page }) => {
  await page.goto("/?e2e=1");
  await page.getByRole("button", { name: /Treino/i }).click();
  await expect(page.getByRole("group", { name: "Modo de treino" })).toBeVisible();
  await page.getByText("Partida contra robô", { exact: true }).click();
  await expect.poll(async () => (await readTrainingSnapshot(page))?.robotVisible).toBe(true);
  const robotHomeZ = (await readTrainingSnapshot(page))?.robotPosition?.z ?? 0;
  await expect
    .poll(async () => (await readTrainingSnapshot(page))?.ballsLaunched ?? 0, { timeout: 10_000 })
    .toBeGreaterThan(0);
  await expect
    .poll(async () => (await readTrainingSnapshot(page))?.ball?.z ?? 0, { timeout: 5_000 })
    .toBeLessThan(0);
  await page.waitForFunction(
    () => {
      const testWindow = window as typeof window & {
        __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
      };
      const ball = testWindow.__TENNIS_TRAINING_TEST__?.snapshot().ball;
      return ball !== null && ball !== undefined && ball.z >= 4 && ball.z <= 6.5;
    },
    undefined,
    { polling: 50, timeout: 20_000 },
  );
  const canvas = page.locator("canvas");
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error("Training court is missing.");
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height * 0.72);
  await page.mouse.down();
  await page.waitForTimeout(50);
  await page.mouse.up();
  await expect.poll(async () => (await readTrainingSnapshot(page))?.hits ?? 0, { timeout: 3_000 }).toBeGreaterThan(0);
  await expect
    .poll(async () => (await readTrainingSnapshot(page))?.robotPosition?.z ?? robotHomeZ, { timeout: 5_000 })
    .toBeGreaterThan(robotHomeZ + 0.5);
  await expect.poll(async () => (await readTrainingSnapshot(page))?.robotReturns ?? 0, { timeout: 5_000 }).toBeGreaterThan(0);
  const returnedRally = await readTrainingSnapshot(page);
  expect(returnedRally?.robotPosition?.z ?? robotHomeZ).toBeGreaterThan(robotHomeZ + 0.5);
  expect(returnedRally?.mode).toBe("robot");
  const firstRobotTarget = returnedRally?.robotReturnTarget;
  expect(firstRobotTarget?.x).toBeGreaterThan(0);
  // Follow the cross-court return. It lands 2.2 m to the right of the starting position.
  await page.keyboard.down("d");
  await expect.poll(async () => (await readTrainingSnapshot(page))?.player?.x ?? 0, { intervals: [16] }).toBeGreaterThan(0.9);
  await page.keyboard.up("d");

  await page.waitForFunction(
    () => {
      const testWindow = window as typeof window & {
        __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
      };
      const ball = testWindow.__TENNIS_TRAINING_TEST__?.snapshot().ball;
      return ball !== null && ball !== undefined && ball.z >= 4 && ball.z <= 6.5;
    },
    undefined,
    { polling: 50, timeout: 20_000 },
  );
  await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height * 0.72, { button: "right", delay: 50 });
  await expect.poll(async () => (await readTrainingSnapshot(page))?.hits ?? 0, { timeout: 3_000 }).toBeGreaterThan(1);
  await expect.poll(async () => (await readTrainingSnapshot(page))?.robotReturns ?? 0, { timeout: 8_000 }).toBeGreaterThan(1);
  expect((await readTrainingSnapshot(page))?.robotReturnTarget?.x).toBeLessThan(0);
  await page.getByRole("button", { name: /Menu/i }).click();
});

test("serve mode waits for the player's charged serve", async ({ page }) => {
  await page.goto("/?e2e=1");
  await page.getByRole("button", { name: /Treino/i }).click();
  await page.getByText("Saque", { exact: true }).click();
  await expect(page.locator(".countdown-overlay")).toBeHidden({ timeout: 8_000 });
  await page.waitForTimeout(700);
  expect(await readTrainingSnapshot(page)).toMatchObject({ mode: "serve", ballsLaunched: 0, ball: null });
  expect((await readTrainingSnapshot(page))?.player?.x).toBeGreaterThan(0.5);
  await page.locator(".training-title").click();
  await page.keyboard.down("d");
  await page.waitForTimeout(900);
  await page.keyboard.up("d");
  await page.keyboard.down("s");
  await page.waitForTimeout(900);
  await page.keyboard.up("s");
  let servingPosition = (await readTrainingSnapshot(page))?.player;
  expect(servingPosition?.x).toBeLessThanOrEqual(trainingDefaults.court.singlesWidth / 4 + 0.05);
  expect(servingPosition?.z).toBeLessThanOrEqual(trainingDefaults.court.length / 2 - 0.35 + 0.05);
  await page.keyboard.down("w");
  await page.waitForTimeout(900);
  await page.keyboard.up("w");
  servingPosition = (await readTrainingSnapshot(page))?.player;
  expect(servingPosition?.z).toBeGreaterThanOrEqual(trainingDefaults.court.length / 2 - 3 - 0.05);

  const serveButton = page.getByRole("button", { name: /Segure para sacar/ });
  const buttonBounds = await serveButton.boundingBox();
  if (!buttonBounds) throw new Error("Serve control is missing.");
  await page.mouse.move(buttonBounds.x + buttonBounds.width / 2, buttonBounds.y + buttonBounds.height / 2);
  await page.mouse.down();
  await expect.poll(async () => (await readTrainingSnapshot(page))?.charging).toBe(true);
  await page.waitForTimeout(450);
  await page.mouse.up();
  await expect.poll(async () => (await readTrainingSnapshot(page))?.serveProgress).not.toBeNull();
  await expect.poll(async () => (await readTrainingSnapshot(page))?.serveProgress ?? 0).toBeGreaterThan(0.4);
  expect((await readTrainingSnapshot(page))?.racketPose?.y).toBeGreaterThan(1.4);
  await expect.poll(async () => (await readTrainingSnapshot(page))?.serveContacted).toBe(true);
  await expect.poll(async () => (await readTrainingSnapshot(page))?.ballsLaunched).toBe(1);
  const serveTarget = (await readTrainingSnapshot(page))?.serveTarget;
  expect(serveTarget?.x).toBeLessThan(-0.25);
  expect(serveTarget?.z).toBeLessThan(-0.45);
  expect(serveTarget?.z).toBeGreaterThan(-trainingDefaults.court.serviceLineDistance);
  await expect.poll(async () => (await readTrainingSnapshot(page))?.ball).not.toBeNull();
  expect((await readTrainingSnapshot(page))?.ballVelocity?.z).toBeLessThan(0);
  await page.waitForFunction(
    () => {
      const testWindow = window as typeof window & {
        __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
      };
      const ball = testWindow.__TENNIS_TRAINING_TEST__?.snapshot().ball;
      return ball !== null && ball !== undefined && ball.z < 0;
    },
    undefined,
    { polling: "raf", timeout: 5_000 },
  );
  await expect.poll(async () => (await readTrainingSnapshot(page))?.ball, { timeout: 6_000 }).toBeNull();

  const secondButtonBounds = await serveButton.boundingBox();
  if (!secondButtonBounds) throw new Error("Serve control is missing after the first attempt.");
  await page.mouse.move(secondButtonBounds.x + secondButtonBounds.width / 2, secondButtonBounds.y + secondButtonBounds.height / 2);
  await page.mouse.down();
  await expect.poll(async () => (await readTrainingSnapshot(page))?.charging).toBe(true);
  await page.waitForTimeout(450);
  await page.mouse.up();
  await page.waitForFunction(
    () => {
      const testWindow = window as typeof window & {
        __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
      };
      const snapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot();
      return snapshot?.ballsLaunched === 2 && (snapshot.serveTarget?.x ?? 0) > 0.25 && (snapshot.player?.x ?? 0) < -0.5;
    },
    undefined,
    { polling: "raf", timeout: 5_000 },
  );
  await page.getByRole("button", { name: /Menu/i }).click();
});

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
  await page.getByRole("button", { name: /Treino/i }).click();
  const countdown = page.locator(".countdown-overlay");
  await expect(countdown).toBeVisible();
  await expect
    .poll(async () => (await readTrainingSnapshot(page))?.animationSettingsAvailable)
    .toBe(true);
  await expect
    .poll(async () => readTrainingSnapshot(page))
    .toMatchObject({ status: "ready", error: null });
  await assertCharacterVisible(page);
  await expect(page.locator(".training-title")).toContainText("Simulação ativa");

  await expect(countdown).toBeHidden({ timeout: 8_000 });

  await expect
    .poll(async () => readTrainingSnapshot(page))
    .toMatchObject({ status: "ready", error: null });
  const initial = await readTrainingSnapshot(page);
  expect(initial?.player).not.toBeNull();
  expect(initial?.renderedPlayer).not.toBeNull();
  expect(initial?.racketPose).not.toBeNull();
  expect(initial?.playerRootRotationY).toBeLessThan(-0.2);
  expect(initial?.camera?.position.y).toBeGreaterThan(5);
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
  expect(charged?.characterMotion.racketLocalPosition?.x).toBeLessThan(
    (initial.characterMotion.racketLocalPosition?.x ?? 0) - 0.05,
  );
  expect(charged?.characterMotion.racketLocalPosition?.z).toBeGreaterThan(
    (initial.characterMotion.racketLocalPosition?.z ?? 0) + 0.04,
  );
  await page.mouse.up();
  await expect.poll(async () => (await readTrainingSnapshot(page))?.charging).toBe(false);
  await expect(forceMeter).toBeHidden();
  const swingFrame = await page.waitForFunction(
    () => {
      const testWindow = window as typeof window & {
        __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
      };
      const snapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot();
      return snapshot?.swing?.strokeSide === "backhand" && (snapshot.characterMotion.torsoPositionX ?? 0) < -0.04 &&
        (snapshot?.characterMotion.torsoRotationY ?? 0) > 0 ? snapshot : null;
    },
    undefined,
    { polling: "raf", timeout: 2_000 },
  );
  const activeSwing = await swingFrame.jsonValue();
  await swingFrame.dispose();
  expect(activeSwing?.swing?.kind).toBe("regular");
  expect(activeSwing?.racketGripDistance).toBeLessThan(0.001);
  expect(activeSwing?.characterMotion.torsoRotationY).toBeGreaterThan(0);
  expect(activeSwing?.characterMotion.torsoPositionX).toBeLessThan(-0.04);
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
    // The arm crosses its resting angle during each stride.
    await expect.poll(async () => {
      const motion = (await readTrainingSnapshot(page))?.characterMotion;
      return Math.abs((motion?.leftArmRotationZ ?? -0.45) + 0.45);
    }, { intervals: [16], timeout: 1000 }).toBeGreaterThan(0.01);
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
  await page.getByRole("button", { name: /Treino/i }).click();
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
      return ball !== null && ball !== undefined && ball.z >= 4 && ball.z <= 6.5;
    },
    undefined,
    { polling: 50, timeout: 20_000 },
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
  expect(returnedBall?.ball?.z).toBeLessThan(0);
  const timeSinceNet = (returnedBall?.ball?.z ?? 0) / (returnedBall?.ballVelocity?.z ?? -1);
  const heightAtNet = (returnedBall?.ball?.y ?? 0) -
    (returnedBall?.ballVelocity?.y ?? 0) * timeSinceNet +
    0.5 * trainingDefaults.physics.gravity.y * timeSinceNet ** 2;
  expect(heightAtNet).toBeGreaterThanOrEqual(
    trainingDefaults.court.netHeight + trainingDefaults.ball.radius - 0.005,
  );
  expect(pageErrors).toEqual([]);
});

test("middle click prepares a high smash and returns the ball with extra power", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/?e2e=1");
  await page.getByRole("button", { name: /Treino/i }).click();
  await expect
    .poll(async () => readTrainingSnapshot(page))
    .toMatchObject({ status: "ready", error: null });
  const canvas = page.locator("canvas");
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error("A quadra 3D não está visível.");
  const infiniteStamina = page.getByRole("checkbox", { name: /Stamina infinita/ });
  await infiniteStamina.uncheck();
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height * 0.4);
  const launchFrame = await page.waitForFunction(() => {
    const testWindow = window as typeof window & {
      __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
    };
    const snapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot();
    const z = snapshot?.ball?.z;
    return z !== undefined && z >= -8 && z < -2 ? snapshot : null;
  });
  await page.mouse.down({ button: "middle" });
  const initial = await launchFrame.jsonValue();
  await launchFrame.dispose();
  const forceMeter = page.getByRole("progressbar", { name: "Força do golpe" });
  const chargeState = await page.evaluate(async ({ startY, launch }) => {
    const testWindow = window as typeof window & {
      __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
    };
    const element = document.querySelector<HTMLElement>(
      '[role="progressbar"][aria-label="Força do golpe"]',
    );
    let snapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot() ?? null;
    while ((snapshot?.chargeRatio ?? 0) < 0.3 || Number(element?.getAttribute("aria-valuenow")) <= 30 ||
      (snapshot?.characterMotion.racketLocalPosition?.y ?? 0) <= startY + 0.2) {
      await new Promise(requestAnimationFrame);
      snapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot() ?? null;
    }
    const prepared = {
      snapshot,
      meter: element ? {
        visible: element.getClientRects().length > 0,
        value: Number(element.getAttribute("aria-valuenow")),
        valueText: element.getAttribute("aria-valuetext"),
        text: element.textContent,
      } : null,
    };
    // Observe both conditions in the same frame loop so the first ball cannot
    // pass the contact window during a round trip to the test runner.
    while (snapshot?.ball && snapshot.player && snapshot.ballVelocity && snapshot.ballsLaunched === launch) {
      const distance = snapshot.player.z - snapshot.ball.z;
      if (snapshot.ballVelocity.z > 0 && distance <= 4.25) break;
      await new Promise(requestAnimationFrame);
      snapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot() ?? null;
    }
    return prepared;
  }, { startY: initial?.characterMotion.racketLocalPosition?.y ?? 0, launch: initial?.ballsLaunched });
  const chargedPreparation = chargeState.snapshot;
  const forceMeterState = chargeState.meter;
  await page.mouse.up({ button: "middle" });
  expect(chargedPreparation?.aim.z).toBeLessThan(-2);
  expect(chargedPreparation?.chargeRatio).toBeGreaterThanOrEqual(0.3);
  expect(forceMeterState?.visible).toBe(true);
  expect(forceMeterState?.valueText).toMatch(/% de carga/);
  expect(forceMeterState?.value).toBeGreaterThan(30);
  expect(forceMeterState?.text).toBe("");
  expect(chargedPreparation?.charging).toBe(true);

  expect(chargedPreparation?.racketGripDistance).toBeLessThan(0.001);
  await assertCharacterVisible(page);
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
      if (snapshot.hits > 0 || snapshot.swing === null) {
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
  expect(preparation?.swing?.chargeRatio).toBeGreaterThanOrEqual(
    chargedPreparation?.chargeRatio ?? 0,
  );
  const contactResultObserved = await expect.poll(async () => {
    const snapshot = await readTrainingSnapshot(page);
    return (snapshot?.hits ?? 0) + (snapshot?.errors ?? 0) - (initial?.errors ?? 0);
  }, {
    timeout: 3_000,
  }).toBeGreaterThan(0).then(() => true, () => false);
  const returned = await readTrainingSnapshot(page);
  if (!contactResultObserved) {
    throw new Error(`Smash nao gerou contato ou erro: ${JSON.stringify({ returned, contactTrace: await contactTracePromise })}`);
  }
  if ((returned?.hits ?? 0) === 0) {
    const contactTrace = await contactTracePromise;
    throw new Error(`Smash nao conseguiu devolver a bola: ${JSON.stringify({ returned, contactTrace })}`);
  }
  expect(returned?.ballsLaunched).toBe(initial?.ballsLaunched);
  expect(returned?.errors).toBe(initial?.errors);
  expect(
    (initial?.playerMotion?.stamina ?? 100) - (returned?.playerMotion?.stamina ?? 100),
  ).toBeGreaterThanOrEqual(36);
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
  await page.getByRole("button", { name: /Treino/i }).click();
  await expect
    .poll(async () => readTrainingSnapshot(page))
    .toMatchObject({ status: "ready", error: null });
  await expect(page.locator(".countdown-overlay")).toBeHidden({ timeout: 8_000 });
  await page.getByRole("checkbox", { name: "Stamina infinita" }).uncheck();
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
    { polling: "raf", timeout: 5_000 },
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

test("mouse buttons choose the stroke even without a ball on that side", async ({ page }) => {
  await page.goto("/?e2e=1");
  await page.getByRole("button", { name: /Treino/i }).click();
  await expect.poll(async () => (await readTrainingSnapshot(page))?.countdown, { timeout: 10000 }).toBe(0);
  const canvas = page.locator("canvas");
  for (const [button, strokeSide] of [["left", "backhand"], ["right", "forehand"]] as const) {
    const swingStarted = page.waitForFunction(
      (expectedSide) => {
        const testWindow = window as typeof window & {
          __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
        };
        const swing = testWindow.__TENNIS_TRAINING_TEST__?.snapshot().swing;
        return swing?.kind === "regular" && swing.strokeSide === expectedSide;
      },
      strokeSide,
      { polling: 50, timeout: 15_000 },
    );
    await canvas.click({ button, position: { x: 400, y: 360 } });
    await swingStarted;
    await expect.poll(async () => (await readTrainingSnapshot(page))?.swing).toBeNull();
  }
});
