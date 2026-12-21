import { openMenu } from "./open-menu";
import { sampleAttribute, watchArenaAudio } from "./arena-audio";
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

async function sampleGaitMotionRanges(
  page: Page,
  frameCount: number,
): Promise<{ leftKneeRange: number; leftArmRange: number }> {
  return page.evaluate(async (frames) => {
    const testWindow = window as typeof window & {
      __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
    };
    let kneeMinimum = Number.POSITIVE_INFINITY;
    let kneeMaximum = Number.NEGATIVE_INFINITY;
    let armMinimum = Number.POSITIVE_INFINITY;
    let armMaximum = Number.NEGATIVE_INFINITY;
    for (let frame = 0; frame < frames; frame++) {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      const motion = testWindow.__TENNIS_TRAINING_TEST__?.snapshot().characterMotion;
      const knee = motion?.leftKneeRotationX ?? 0;
      const arm = motion?.leftArmRotationZ ?? 0;
      kneeMinimum = Math.min(kneeMinimum, knee);
      kneeMaximum = Math.max(kneeMaximum, knee);
      armMinimum = Math.min(armMinimum, arm);
      armMaximum = Math.max(armMaximum, arm);
    }
    return { leftKneeRange: kneeMaximum - kneeMinimum, leftArmRange: armMaximum - armMinimum };
  }, frameCount);
}

test("training opens a controls guide from the help button and keeps stamina above powers", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await openMenu(page, "/?e2e=1");
  await page.getByRole("button", { name: /Treino/i }).click();

  const helpButton = page.getByRole("button", { name: "Ajuda: como jogar" });
  const powerHud = page.locator(".power-hud");
  await expect(helpButton).toBeVisible();
  await expect(powerHud).toBeVisible();
  await expect(page.locator(".training-title")).not.toContainText(/tennis duel/i);
  await expect(page.locator(".training-title")).toContainText("Simulação ativa");
  await expect(powerHud.locator(".power-row")).toHaveCSS("column-gap", "12px");
  await expect(powerHud.getByRole("progressbar", { name: "Stamina" })).toBeVisible();
  await expect(powerHud).not.toContainText("Energia");
  const hudBounds = await powerHud.boundingBox();
  const staminaBounds = await powerHud.locator(".power-stamina").boundingBox();
  const powersBounds = await powerHud.locator(".power-row").boundingBox();
  expect(hudBounds).not.toBeNull();
  expect(staminaBounds).not.toBeNull();
  expect(powersBounds).not.toBeNull();
  if (!hudBounds || !staminaBounds || !powersBounds) throw new Error("Shared resource HUD is missing.");
  expect(Math.abs(hudBounds.x + hudBounds.width / 2 - 1366 / 2)).toBeLessThan(4);
  expect(staminaBounds.y + staminaBounds.height).toBeLessThan(powersBounds.y + 2);

  await helpButton.click();
  const dialog = page.getByRole("dialog", { name: "Controles" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("Mover", { exact: true })).toBeVisible();
  await expect(dialog.getByText("Correr", { exact: true })).toBeVisible();
  await expect(dialog.getByText("Forehand", { exact: true })).toBeVisible();
  await expect(dialog.getByText("Backhand", { exact: true })).toBeVisible();
  await expect(dialog.locator("kbd").filter({ hasText: "W" })).toBeVisible();
  await expect(dialog.locator("kbd").filter({ hasText: "Shift" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page.getByRole("radio", { name: "Saque" }).check();
  await helpButton.click();
  const serveDialog = page.getByRole("dialog", { name: "Controles" });
  await expect(serveDialog.getByText("Segure e solte para sacar", { exact: true })).toBeVisible();
  await expect(serveDialog.getByText("Backhand", { exact: true })).toHaveCount(0);
  await expect(serveDialog.getByText("Forehand", { exact: true })).toHaveCount(0);
  await expect(serveDialog.getByText("Smash", { exact: true })).toHaveCount(0);
  await page.keyboard.press("Escape");
});

async function chargeTrainingPointer(
  page: Page,
  options: {
    button: 0 | 1 | 2;
    holdMs: number;
    xRatio?: number;
    yRatio?: number;
    targetSelector?: string;
    waitForBackhandFrame?: boolean;
    waitForServeFlight?: boolean;
  },
) {
  const targetSelector = options.targetSelector ?? "canvas";
  const bounds = await page.locator(targetSelector).boundingBox();
  if (!bounds) throw new Error(`Training pointer target is missing: ${targetSelector}`);
  const x = bounds.x + bounds.width * (options.xRatio ?? 0.5);
  const y = bounds.y + bounds.height * (options.yRatio ?? 0.72);
  await page.mouse.move(x, y);
  return page.evaluate(async ({ button, holdMs, targetSelector, x, y, waitForBackhandFrame, waitForServeFlight }) => {
    const target = document.querySelector<HTMLElement>(targetSelector);
    if (!target) throw new Error(`Pointer target is missing: ${targetSelector}`);
    const testWindow = window as typeof window & {
      __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
    };
    const buttons = button === 1 ? 4 : button === 2 ? 2 : 1;
    const pointer = (type: "pointerdown" | "pointerup") => target.dispatchEvent(new PointerEvent(type, {
      button,
      buttons: type === "pointerdown" ? buttons : 0,
      clientX: x,
      clientY: y,
      pointerId: 1,
      pointerType: "mouse",
      bubbles: true,
      cancelable: true,
    }));
    const initialSnapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot() ?? null;
    pointer("pointerdown");
    await new Promise((resolve) => window.setTimeout(resolve, holdMs));
    const snapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot() ?? null;
    const meter = document.querySelector<HTMLElement>('[role="progressbar"][aria-label="Força do golpe"]');
    const meterState = meter ? {
      visible: meter.getClientRects().length > 0,
      value: Number(meter.getAttribute("aria-valuenow")),
      valueText: meter.getAttribute("aria-valuetext"),
      hasDetails: meter.querySelector("[data-charge-value], [data-charge-label]") !== null,
      text: meter.textContent,
    } : null;
    pointer("pointerup");
    let releasedSnapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot() ?? null;
    let blockedChargeSnapshot: TrainingSnapshot | null = null;
    let flightSnapshot: TrainingSnapshot | null = null;
    if (waitForServeFlight) {
      const deadline = performance.now() + 8_000;
      const launched = (candidate: TrainingSnapshot | null) =>
        candidate !== null && initialSnapshot !== null &&
        candidate.ballsLaunched > initialSnapshot.ballsLaunched &&
        candidate.ball !== null && candidate.ballVelocity !== null;
      while (!launched(releasedSnapshot) && performance.now() < deadline) {
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        releasedSnapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot() ?? null;
      }
      if (!launched(releasedSnapshot)) throw new Error("Serve flight was not observed in the browser frame loop.");
      flightSnapshot = releasedSnapshot;
    }
    if (waitForBackhandFrame) {
      const deadline = performance.now() + 8_000;
      const isBackhandFrame = (candidate: TrainingSnapshot | null) => candidate?.swing?.strokeSide === "backhand" &&
        (candidate.characterMotion.torsoPositionX ?? 0) < -0.04 &&
        (candidate.characterMotion.torsoRotationY ?? 0) > 0;
      while (!isBackhandFrame(releasedSnapshot) && performance.now() < deadline) {
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        releasedSnapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot() ?? null;
      }
      if (!isBackhandFrame(releasedSnapshot)) throw new Error("Backhand swing frame was not observed after release.");
      pointer("pointerdown");
      blockedChargeSnapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot() ?? null;
      pointer("pointerup");
    }
    return { snapshot, meter: meterState, releasedSnapshot, blockedChargeSnapshot, flightSnapshot };
  }, { ...options, x, y, targetSelector });
}

async function chargeWhenBallReaches(page: Page, options: {
  button: 0 | 1 | 2;
  holdMs: number;
  expectedBallsLaunched?: number;
  minimumRobotReturns?: number;
  contactLeadSeconds: number;
  contactReachMinZ: number;
  contactReachMaxZ: number;
}) {
  const bounds = await page.locator("canvas").boundingBox();
  if (!bounds) throw new Error("Training canvas is missing.");
  const x = bounds.x + bounds.width / 2;
  const y = bounds.y + bounds.height * 0.72;
  await page.mouse.move(x, y);
  return page.evaluate(async ({ button, holdMs, expectedBallsLaunched, minimumRobotReturns, contactLeadSeconds, contactReachMinZ, contactReachMaxZ, x, y }) => {
    const target = document.querySelector<HTMLCanvasElement>("canvas");
    const testWindow = window as typeof window & {
      __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
    };
    if (!target || !testWindow.__TENNIS_TRAINING_TEST__) throw new Error("Training E2E hooks are unavailable.");
    const deadline = performance.now() + 20_000;
    const buttons = button === 1 ? 4 : button === 2 ? 2 : 1;
    let firstSnapshot: TrainingSnapshot | null = null;
    let movementKey: "KeyA" | "KeyD" | null = null;
    const dispatchKey = (type: "keydown" | "keyup", code: "KeyA" | "KeyD") => {
      window.dispatchEvent(new KeyboardEvent(type, {
        bubbles: true,
        cancelable: true,
        code,
        key: code === "KeyA" ? "a" : "d",
      }));
    };
    try {
      while (performance.now() < deadline) {
        const snapshot = testWindow.__TENNIS_TRAINING_TEST__.snapshot();
        firstSnapshot ??= snapshot;
        const hasExpectedLaunch = expectedBallsLaunched === undefined || snapshot.ballsLaunched === expectedBallsLaunched;
        const robotHasReturned = minimumRobotReturns === undefined || snapshot.robotReturns >= minimumRobotReturns;
        const velocity = snapshot.ballVelocity ?? { x: 0, y: 0, z: 0 };
        const contactX = snapshot.ball ? snapshot.ball.x + velocity.x * contactLeadSeconds : null;
        const contactZ = snapshot.ball ? snapshot.ball.z + velocity.z * contactLeadSeconds : null;
        if (snapshot.ball && snapshot.player && contactX !== null) {
          const horizontalOffset = contactX - snapshot.player.x;
          const nextKey = Math.abs(horizontalOffset) <= 0.45 ? null : horizontalOffset > 0 ? "KeyD" : "KeyA";
          if (nextKey !== movementKey) {
            if (movementKey) dispatchKey("keyup", movementKey);
            if (nextKey) dispatchKey("keydown", nextKey);
            movementKey = nextKey;
          }
        }
        const aligned = contactX === null || !snapshot.player || Math.abs(contactX - snapshot.player.x) <= 0.45;
        const insideContactDepth = contactZ !== null && snapshot.player !== null &&
          contactZ - snapshot.player.z >= contactReachMinZ &&
          contactZ - snapshot.player.z <= contactReachMaxZ;
        if (hasExpectedLaunch && robotHasReturned && snapshot.ball && insideContactDepth && aligned && velocity.z > 0) {
          if (movementKey) {
            dispatchKey("keyup", movementKey);
            movementKey = null;
          }
          const pointer = (type: "pointerdown" | "pointerup") => target.dispatchEvent(new PointerEvent(type, {
            button,
            buttons: type === "pointerdown" ? buttons : 0,
            clientX: x,
            clientY: y,
            pointerId: 1,
            pointerType: "mouse",
            bubbles: true,
            cancelable: true,
          }));
          pointer("pointerdown");
          await new Promise((resolve) => window.setTimeout(resolve, holdMs));
          const charged = testWindow.__TENNIS_TRAINING_TEST__.snapshot();
          pointer("pointerup");
          return charged;
      }
      await new Promise((resolve) => window.setTimeout(resolve, 8));
    }
      const last = testWindow.__TENNIS_TRAINING_TEST__.snapshot();
      const lastVelocity = last.ballVelocity ?? { x: 0, y: 0, z: 0 };
      const lastContactX = last.ball ? last.ball.x + lastVelocity.x * contactLeadSeconds : null;
      const lastContactZ = last.ball ? last.ball.z + lastVelocity.z * contactLeadSeconds : null;
      throw new Error(`Ball did not enter the racket contact window in time: ${JSON.stringify({
        ballsLaunched: last.ballsLaunched,
        hits: last.hits,
        initialRobotReturns: firstSnapshot?.robotReturns,
        robotReturns: last.robotReturns,
        robotReturnTarget: last.robotReturnTarget,
        expectedBallsLaunched,
        minimumRobotReturns,
        ball: last.ball,
        ballVelocity: lastVelocity,
        predictedContact: lastContactX === null || lastContactZ === null ? null : { x: lastContactX, z: lastContactZ },
        player: last.player,
      })}`);
    } finally {
      if (movementKey) dispatchKey("keyup", movementKey);
    }
  }, { ...options, x, y });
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
    await openMenu(page);
    await page.getByRole("button", { name: /Treino/i }).click();
    await expect(page.locator(".training-panel")).toBeVisible();
    await expect(page.getByRole("button", { name: "Ajuda: como jogar" })).toBeVisible();
    const controls = await page.locator(".power-hud").boundingBox();
    const panel = await page.locator(".training-panel").boundingBox();
    const help = await page.getByRole("button", { name: "Ajuda: como jogar" }).boundingBox();
    expect(controls).not.toBeNull();
    expect(panel).not.toBeNull();
    expect(help).not.toBeNull();
    if (!controls || !panel || !help) throw new Error("Training HUD elements are missing.");

    const overlaps = (
      first: { x: number; y: number; width: number; height: number },
      second: { x: number; y: number; width: number; height: number },
    ) =>
      first.x < second.x + second.width && first.x + first.width > second.x &&
      first.y < second.y + second.height && first.y + first.height > second.y;
    expect(overlaps(controls, help)).toBe(false);
    expect(overlaps(help, panel)).toBe(false);
    expect(controls.x).toBeGreaterThanOrEqual(0);
    expect(controls.x + controls.width).toBeLessThanOrEqual(viewport.width);
    await page.getByRole("button", { name: /Menu/i }).click();
  }
});

test("robot training mode starts from the opponent side and shows the robot", async ({ page }) => {
  await openMenu(page, "/?e2e=1");
  await page.getByRole("button", { name: /Treino/i }).click();
  await expect(page.getByRole("group", { name: "Modo de treino" })).toBeVisible();
  await page.getByText("Partida contra robô", { exact: true }).click();
  await expect.poll(async () => (await readTrainingSnapshot(page))?.robotVisible).toBe(true);
  const robot = (await readTrainingSnapshot(page))?.robotPosition;
  expect(robot?.z).toBeLessThan(-trainingDefaults.court.length / 2);
  expect(robot?.x).toBeLessThan(-0.5);
  await expect
    .poll(async () => (await readTrainingSnapshot(page))?.ballsLaunched ?? 0, { timeout: 10_000 })
    .toBeGreaterThan(0);
  // The helper waits for a live incoming ball and predicts the contact point
  // from its velocity; this avoids pinning the attempt to a launch that ended.
  await chargeWhenBallReaches(page, {
    button: 0,
    holdMs: 50,
    contactLeadSeconds: trainingDefaults.racket.idealContactSeconds + 0.05,
    contactReachMinZ: trainingDefaults.racket.contactReach.minZ - trainingDefaults.racket.sensorHalfExtents.z,
    contactReachMaxZ: trainingDefaults.racket.contactReach.maxZ + trainingDefaults.racket.sensorHalfExtents.z,
  });
  await expect.poll(async () => (await readTrainingSnapshot(page))?.hits ?? 0, { timeout: 3_000 }).toBeGreaterThan(0);

  // Move toward the first alternating side while the robot plays the ball.
  await page.keyboard.down("d");
  await expect.poll(async () => (await readTrainingSnapshot(page))?.player?.x ?? 0, { intervals: [16] })
    .toBeGreaterThan(1.85);
  await page.keyboard.up("d");
  const firstHit = await readTrainingSnapshot(page);
  const returnedRally = await chargeWhenBallReaches(page, {
    button: 2,
    holdMs: 50,
    expectedBallsLaunched: firstHit?.ballsLaunched,
    // Require a new return for this rally; an earlier launcher ball must not satisfy the counter.
    minimumRobotReturns: (firstHit?.robotReturns ?? 0) + 1,
    contactLeadSeconds: trainingDefaults.racket.idealContactSeconds + 0.05,
    contactReachMinZ: trainingDefaults.racket.contactReach.minZ - trainingDefaults.racket.sensorHalfExtents.z,
    contactReachMaxZ: trainingDefaults.racket.contactReach.maxZ + trainingDefaults.racket.sensorHalfExtents.z,
  });
  expect(returnedRally?.mode).toBe("robot");
  expect(returnedRally?.robotGripDistance).toBeLessThan(0.001);
  expect(returnedRally?.robotReturnTarget?.x).toBeGreaterThan(0);
  await expect.poll(async () => (await readTrainingSnapshot(page))?.hits ?? 0, { timeout: 10_000 }).toBeGreaterThan(1);
  await expect.poll(async () => (await readTrainingSnapshot(page))?.robotReturns ?? 0, { timeout: 12_000 }).toBeGreaterThan(1);
  expect((await readTrainingSnapshot(page))?.robotReturnTarget?.x).toBeLessThan(0);
  await page.getByRole("button", { name: /Menu/i }).click();
});

test("serve mode waits for the player's charged serve", async ({ page }) => {
  await openMenu(page, "/?e2e=1");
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
  const baseline = trainingDefaults.court.length / 2;
  expect(servingPosition?.z).toBeLessThanOrEqual(baseline + trainingDefaults.court.baselineRunoff);
  expect(servingPosition?.z).toBeGreaterThan(baseline);
  await page.keyboard.down("w");
  await page.waitForTimeout(900);
  await page.keyboard.up("w");
  servingPosition = (await readTrainingSnapshot(page))?.player;
  expect(servingPosition?.z).toBeGreaterThan(baseline + 0.6);

  const serveButton = page.getByRole("button", { name: /Segure para sacar/ });
  await expect(serveButton).toBeVisible();
  const firstServeCharge = await chargeTrainingPointer(page, {
    button: 0,
    holdMs: 450,
    targetSelector: "[data-serve-action]",
    xRatio: 0.5,
    yRatio: 0.5,
    waitForServeFlight: true,
  });
  const serveFlight = firstServeCharge.flightSnapshot;
  expect(serveFlight?.serveProgress).not.toBeNull();
  expect(serveFlight?.serveProgress ?? 0).toBeGreaterThan(0.4);
  expect(serveFlight?.racketPose?.y).toBeGreaterThan(1.4);
  expect(serveFlight?.serveContacted).toBe(true);
  expect(serveFlight?.player?.z).toBeGreaterThan(baseline);
  expect(serveFlight?.ballsLaunched).toBe(1);
  const serveTarget = serveFlight?.serveTarget;
  expect(serveTarget?.x).toBeLessThan(-0.25);
  expect(serveTarget?.z).toBeLessThan(-0.45);
  expect(serveTarget?.z).toBeGreaterThan(-trainingDefaults.court.serviceLineDistance);
  expect(serveFlight?.ballVelocity?.z).toBeLessThan(0);
  await page.waitForFunction(
    () => {
      const testWindow = window as typeof window & {
        __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
      };
      const ball = testWindow.__TENNIS_TRAINING_TEST__?.snapshot().ball;
      return ball === null || (ball !== undefined && ball.z < 0);
    },
    undefined,
    { polling: 50, timeout: 10_000 },
  );
  await expect.poll(async () => (await readTrainingSnapshot(page))?.ball, { timeout: 6_000 }).toBeNull();

  await chargeTrainingPointer(page, {
    button: 0,
    holdMs: 450,
    targetSelector: "[data-serve-action]",
    xRatio: 0.5,
    yRatio: 0.5,
  });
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

  await openMenu(page, "/?e2e=1");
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
  const landingSnapshotHandle = await page.waitForFunction(
    () => {
      const testWindow = window as typeof window & {
        __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
      };
      const snapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot();
      return snapshot?.landing && snapshot.landingMarkerVisible ? snapshot : null;
    },
    undefined,
    { polling: "raf", timeout: 10_000 },
  );
  const landingSnapshot = await landingSnapshotHandle.jsonValue();
  await landingSnapshotHandle.dispose();
  await assertCharacterVisible(page);
  const landing = landingSnapshot.landing;
  expect(landing?.z).toBeGreaterThan(0.7);
  expect(landing?.z).toBeLessThan(trainingDefaults.court.length / 2);
  expect(Math.abs(landing?.x ?? 99)).toBeLessThan(trainingDefaults.court.singlesWidth / 2);

  const canvas = page.locator("canvas");
  const canvasBounds = await canvas.boundingBox();
  if (!canvasBounds) throw new Error("A tela 3D do treino não está visível.");
  const chargeState = await chargeTrainingPointer(page, {
    button: 0,
    holdMs: 300,
    waitForBackhandFrame: true,
  });
  const charged = chargeState.snapshot;
  if (!charged) throw new Error("Training charge snapshot is missing.");
  const forceMeter = page.getByRole("progressbar", { name: "Força do golpe" });
  expect(chargeState.meter?.visible).toBe(true);
  expect(chargeState.meter?.value).toBeGreaterThan(20);
  expect(chargeState.meter?.hasDetails).toBe(false);
  expect(chargeState.meter?.text).toBe("");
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
  await expect.poll(async () => (await readTrainingSnapshot(page))?.charging).toBe(false);
  await expect(forceMeter).toBeHidden({ timeout: 5_000 });
  const activeSwing = chargeState.releasedSnapshot;
  expect(activeSwing?.swing?.kind).toBe("regular");
  expect(activeSwing?.racketGripDistance).toBeLessThan(0.001);
  expect(activeSwing?.characterMotion.torsoRotationY).toBeGreaterThan(0);
  expect(activeSwing?.characterMotion.torsoPositionX).toBeLessThan(-0.04);
  await assertCharacterVisible(page);

  expect(chargeState.blockedChargeSnapshot?.charging).toBe(false);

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
      const backpedalFrame = await page.waitForFunction(
        (initialZ) => {
          const testWindow = window as typeof window & {
            __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
          };
          const snapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot();
          return (snapshot?.renderedPlayer?.z ?? initialZ) > initialZ + 0.2 &&
            (snapshot?.characterMotion.torsoRotationX ?? 0) > 0.03
            ? snapshot
            : null;
        },
        beforeBackpedal?.renderedPlayer?.z ?? initial.renderedPlayer.z,
        { polling: "raf", timeout: 5_000 },
      );
      const backpedaling = await backpedalFrame.jsonValue();
      await backpedalFrame.dispose();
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
    const gaitRanges = await sampleGaitMotionRanges(page, 60);
    expect(gaitRanges.leftKneeRange).toBeGreaterThan(0.1);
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
    expect(gaitRanges.leftArmRange).toBeGreaterThan(0.01);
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
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
  expect(await readTrainingSnapshot(page)).toMatchObject({ status: "ready", error: null });
  expect(uncaughtErrors).toEqual([]);
  expect(failedResponses).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test("a timed training return clears the net into the opponent's half", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await openMenu(page, "/?e2e=1");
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

  await openMenu(page, "/?e2e=1");
  await page.getByRole("button", { name: /Treino/i }).click();
  await expect
    .poll(async () => readTrainingSnapshot(page))
    .toMatchObject({ status: "ready", error: null });
  const canvas = page.locator("canvas");
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error("A quadra 3D não está visível.");
  const forceMeter = page.getByRole("progressbar", { name: "Força do golpe" });
  const infiniteStamina = page.getByRole("checkbox", { name: /Stamina infinita/ });
  await infiniteStamina.uncheck();
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height * 0.4);
  const chargeState = await page.evaluate(async ({ x, y }) => {
    const testWindow = window as typeof window & {
      __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
    };
    const canvas = document.querySelector<HTMLCanvasElement>("canvas");
    if (!canvas || !testWindow.__TENNIS_TRAINING_TEST__) throw new Error("Training E2E hooks are unavailable.");
    const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    let initial = testWindow.__TENNIS_TRAINING_TEST__.snapshot();
    const launchDeadline = performance.now() + 15_000;
    while ((!initial.ball || initial.ball.z < -8) && performance.now() < launchDeadline) {
      await nextFrame();
      initial = testWindow.__TENNIS_TRAINING_TEST__.snapshot();
    }
    if (!initial.ball || initial.ball.z < -8) throw new Error("Launcher ball did not reach the smash setup window.");
    const launch = initial.ballsLaunched;
    const startY = initial.characterMotion.racketLocalPosition?.y ?? 0;
    const pointer = (type: "pointerdown" | "pointerup") => canvas.dispatchEvent(new PointerEvent(type, {
      button: 1,
      buttons: type === "pointerdown" ? 4 : 0,
      clientX: x,
      clientY: y,
      pointerId: 1,
      pointerType: "mouse",
      bubbles: true,
      cancelable: true,
    }));
    pointer("pointerdown");
    const element = document.querySelector<HTMLElement>(
      '[role="progressbar"][aria-label="Força do golpe"]',
    );
    let snapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot() ?? null;
    const chargeDeadline = performance.now() + 15_000;
    while (((snapshot?.chargeRatio ?? 0) < 0.3 || Number(element?.getAttribute("aria-valuenow")) <= 30 ||
      (snapshot?.characterMotion.racketLocalPosition?.y ?? 0) <= startY + 0.2) && performance.now() < chargeDeadline) {
      await nextFrame();
      snapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot() ?? null;
    }
    if (!snapshot || (snapshot.chargeRatio ?? 0) < 0.3) throw new Error("Smash charge did not reach its measured window.");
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
    const contactDeadline = performance.now() + 15_000;
    while (snapshot?.ball && snapshot.player && snapshot.ballVelocity && snapshot.ballsLaunched === launch && performance.now() < contactDeadline) {
      const distance = snapshot.player.z - snapshot.ball.z;
      if (snapshot.ballVelocity.z > 0 && distance <= 4.25) break;
      await nextFrame();
      snapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot() ?? null;
    }
    pointer("pointerup");
    const contactTrace: Array<Record<string, unknown>> = [];
    const outcomeDeadline = performance.now() + 3_000;
    let releasedSnapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot() ?? null;
    const swingStartedSnapshot = releasedSnapshot;
    while (releasedSnapshot &&
      releasedSnapshot.hits === initial.hits &&
      releasedSnapshot.errors === initial.errors &&
      releasedSnapshot.swing !== null &&
      performance.now() < outcomeDeadline) {
      if (releasedSnapshot.swing?.kind === "smash") {
        contactTrace.push({
          elapsed: releasedSnapshot.swing.elapsed,
          target: releasedSnapshot.swing.contactTargetWorld,
          ball: releasedSnapshot.ball,
          racket: releasedSnapshot.racketPose,
        });
      }
      await nextFrame();
      releasedSnapshot = testWindow.__TENNIS_TRAINING_TEST__?.snapshot() ?? null;
    }
    return { initial, prepared, releasedSnapshot: swingStartedSnapshot, outcomeSnapshot: releasedSnapshot, contactTrace };
  }, { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height * 0.4 });
  const initial = chargeState.initial;
  const chargedPreparation = chargeState.prepared.snapshot;
  const forceMeterState = chargeState.prepared.meter;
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
  expect(chargeState.releasedSnapshot?.swing?.kind).toBe("smash");
  const preparation = chargeState.releasedSnapshot;
  await assertCharacterVisible(page);
  expect(preparation?.swing?.chargeRatio).toBeGreaterThanOrEqual(
    chargedPreparation?.chargeRatio ?? 0,
  );
  const returned = chargeState.outcomeSnapshot;
  const contactResultObserved = (returned?.hits ?? 0) > (initial?.hits ?? 0) ||
    (returned?.errors ?? 0) > (initial?.errors ?? 0);
  if (!contactResultObserved) {
    throw new Error(`Smash nao gerou contato ou erro: ${JSON.stringify({ returned, contactTrace: chargeState.contactTrace })}`);
  }
  if ((returned?.hits ?? 0) === 0) {
    throw new Error(`Smash nao conseguiu devolver a bola: ${JSON.stringify({ returned, contactTrace: chargeState.contactTrace })}`);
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
  await page.addInitScript(watchArenaAudio);
  await openMenu(page, "/?e2e=1");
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
  expect(airborne?.characterMotion.support).toBeNull();
  expect(airborne?.racketGripDistance).toBeLessThan(0.001);
  await assertCharacterVisible(page);
  await expect
    .poll(async () => (await readTrainingSnapshot(page))?.playerMotion?.phase)
    .toBe("grounded");

  const surprise = await sampleAttribute(page, "crowd-oh");
  await expect(page.locator("html")).not.toHaveAttribute(surprise, /^[01]$/);
  const diveState = await page.evaluate(async ({ maxContactHeight, ballRadius, maxRacketReach, fixedStepSeconds, gravityY }) => {
    const testWindow = window as typeof window & {
      __TENNIS_TRAINING_TEST__?: { snapshot: () => TrainingSnapshot };
    };
    const training = testWindow.__TENNIS_TRAINING_TEST__;
    if (!training) throw new Error("Training E2E hooks are unavailable.");
    const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    const contactDeadline = performance.now() + 12_000;
    let beforeDive = training.snapshot();
    const isContactWindow = (snapshot: TrainingSnapshot) => {
      if (!snapshot.ball || !snapshot.player || !snapshot.ballVelocity) return false;
      const predicted = {
        x: snapshot.ball.x + snapshot.ballVelocity.x * fixedStepSeconds,
        y: snapshot.ball.y + snapshot.ballVelocity.y * fixedStepSeconds +
          0.5 * gravityY * fixedStepSeconds ** 2,
        z: snapshot.ball.z + snapshot.ballVelocity.z * fixedStepSeconds,
      };
      return predicted.y >= ballRadius &&
        predicted.y <= maxContactHeight &&
        snapshot.ballVelocity.y < -0.1 &&
        snapshot.ball.z > 0 &&
        Math.hypot(predicted.x - snapshot.player.x, predicted.z - snapshot.player.z) <= maxRacketReach;
    };
    while (!isContactWindow(beforeDive) && performance.now() < contactDeadline) {
      await nextFrame();
      beforeDive = training.snapshot();
    }
    if (!isContactWindow(beforeDive)) throw new Error("Ball did not enter the dive contact window.");
    const dispatchKey = (type: "keydown" | "keyup", code: "KeyW" | "KeyF") => {
      const key = code === "KeyW" ? "w" : "f";
      window.dispatchEvent(new KeyboardEvent(type, {
        key,
        code,
        bubbles: true,
        cancelable: true,
      }));
    };
    dispatchKey("keydown", "KeyW");
    dispatchKey("keydown", "KeyF");
    const diveDeadline = performance.now() + 2_000;
    let movingDive = training.snapshot();
    while ((movingDive.playerMotion?.phase !== "diving" ||
      (movingDive.swing?.elapsed ?? 0) < 0.13) && performance.now() < diveDeadline) {
      await nextFrame();
      movingDive = training.snapshot();
    }
    dispatchKey("keyup", "KeyW");
    dispatchKey("keyup", "KeyF");
    if (movingDive.playerMotion?.phase !== "diving" || (movingDive.swing?.elapsed ?? 0) < 0.13) {
      throw new Error("Dive did not remain active long enough to inspect its movement.");
    }
    const hitDeadline = performance.now() + 1_200;
    let hitSnapshot = training.snapshot();
    while ((hitSnapshot.hits ?? 0) <= beforeDive.hits &&
      hitSnapshot.playerMotion?.phase !== "recovering" &&
      hitSnapshot.playerMotion?.phase !== "grounded" &&
      performance.now() < hitDeadline) {
      await nextFrame();
      hitSnapshot = training.snapshot();
    }
    const recoveryDeadline = performance.now() + 2_000;
    let recoveryPosition = training.snapshot();
    while (recoveryPosition.playerMotion?.phase !== "recovering" &&
      recoveryPosition.playerMotion?.phase !== "grounded" &&
      performance.now() < recoveryDeadline) {
      await nextFrame();
      recoveryPosition = training.snapshot();
    }
    if (recoveryPosition.playerMotion?.phase !== "recovering") {
      throw new Error("Dive recovery phase was not observed.");
    }
    await new Promise((resolve) => window.setTimeout(resolve, 100));
    const afterRecoveryDelay = training.snapshot();
    const groundedDeadline = performance.now() + 4_000;
    let groundedSnapshot = afterRecoveryDelay;
    while (groundedSnapshot.playerMotion?.phase !== "grounded" && performance.now() < groundedDeadline) {
      await nextFrame();
      groundedSnapshot = training.snapshot();
    }
    return { beforeDive, movingDive, hitSnapshot, recoveryPosition, afterRecoveryDelay, groundedSnapshot };
  }, {
    maxContactHeight: trainingDefaults.player.dive.maxContactHeightMeters,
    ballRadius: trainingDefaults.ball.radius,
    maxRacketReach: trainingDefaults.player.dive.maxRacketReachMeters,
    fixedStepSeconds: trainingDefaults.physics.fixedStepSeconds,
    gravityY: trainingDefaults.physics.gravity.y,
  });
  const { beforeDive, movingDive, hitSnapshot, recoveryPosition, afterRecoveryDelay, groundedSnapshot } = diveState;
  if (hitSnapshot.hits <= beforeDive.hits) {
    const contactState = (snapshot: TrainingSnapshot) => ({
      hits: snapshot.hits,
      ballsLaunched: snapshot.ballsLaunched,
      ball: snapshot.ball,
      ballVelocity: snapshot.ballVelocity,
      player: snapshot.player,
      playerMotion: snapshot.playerMotion,
      swing: snapshot.swing,
    });
    console.info("Dive contact diagnosis", JSON.stringify({
      beforeDive: contactState(beforeDive),
      movingDive: contactState(movingDive),
      hitSnapshot: contactState(hitSnapshot),
      recoveryPosition: contactState(recoveryPosition),
    }));
  }
  expect(movingDive.swing?.kind).toBe("dive");
  expect(movingDive.player?.z).toBeLessThan((beforeDive.player?.z ?? 0) - 0.2);
  expect(movingDive.playerRootRotationX).toBeLessThan(-0.2);
  expect(movingDive.characterMotion.support).toBeNull();
  expect(movingDive.racketGripDistance).toBeLessThan(0.001);
  expect(hitSnapshot.hits).toBeGreaterThan(beforeDive.hits);
  await expect(page.locator("html")).toHaveAttribute(surprise, /^[01]$/);
  expect(recoveryPosition.playerMotion?.phase).toBe("recovering");
  expect(recoveryPosition.characterMotion.support).toBeNull();
  expect(recoveryPosition.racketGripDistance).toBeLessThan(0.001);
  expect(afterRecoveryDelay.player?.z).toBe(recoveryPosition.player?.z);
  expect(recoveryPosition.playerMotion?.stamina).toBeLessThan(beforeDive.playerMotion?.stamina ?? 100);
  expect(groundedSnapshot.playerMotion?.phase).toBe("grounded");
  await assertCharacterVisible(page);
});

test("mouse buttons choose the stroke even without a ball on that side", async ({ page }) => {
  await openMenu(page, "/?e2e=1");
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

test("footwork releases a diagonal sprint, reverses and settles back into guard", async ({ page }) => {
  await openMenu(page, "/?e2e=1");
  await page.getByRole("button", { name: /Treino/i }).click();
  await expect.poll(() => readTrainingSnapshot(page)).toMatchObject({ status: "ready", error: null });
  await expect(page.locator(".countdown-overlay")).toBeHidden({ timeout: 8_000 });
  const initial = await readTrainingSnapshot(page);
  const guard = initial!.characterMotion;
  expect(guard.support).toBeNull();
  expect(guard.leftFingerCurls).toHaveLength(5);
  for (const curl of guard.leftFingerCurls) {
    expect(curl).toBeGreaterThanOrEqual(0);
    expect(curl).toBeLessThan(0.3);
  }
  expect(guard.rightShoe!.x - guard.leftShoe!.x).toBeGreaterThan(0.62);
  await page.keyboard.down("Shift");
  await page.keyboard.down("w");
  await page.keyboard.down("d");
  try {
    const sides = await page.evaluate(async () => {
      const observed = new Set<string>();
      const end = performance.now() + 850;
      while (performance.now() < end && observed.size < 2) {
        await new Promise(requestAnimationFrame);
        const motion = window.__TENNIS_TRAINING_TEST__!.snapshot().characterMotion;
        if (!motion.support) continue;
        const shoe = motion.support === "right" ? motion.rightShoe : motion.leftShoe;
        if (shoe && Math.abs(shoe.y - 0.102) < 0.001) observed.add(motion.support);
      }
      return [...observed].sort();
    });
    expect(sides).toEqual(["left", "right"]);
    const turn = await readTrainingSnapshot(page);
    for (const curl of turn!.characterMotion.leftFingerCurls) expect(curl).toBeGreaterThan(0.35);
    expect(turn!.racketGripDistance).toBeLessThan(0.001);
    await page.keyboard.up("w");
    await page.keyboard.up("d");
    await page.keyboard.down("a");
    await expect.poll(async () => (await readTrainingSnapshot(page))!.player!.x)
      .toBeLessThan(turn!.player!.x - 0.45);
  } finally {
    for (const key of ["a", "w", "d", "Shift"]) await page.keyboard.up(key);
  }
  await expect.poll(async () => {
    const motion = (await readTrainingSnapshot(page))!.characterMotion;
    return [motion.support, motion.leftShoe, motion.rightShoe, motion.leftFingerCurls];
  }).toEqual([null, guard.leftShoe, guard.rightShoe, guard.leftFingerCurls]);
});
