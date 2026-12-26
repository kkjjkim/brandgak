"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { track } from "@/lib/track";
import { canRun3D, prefersReducedMotion } from "@/lib/motion";
import { BIZ, MAX_P, MIN_P, makePlan, planCount, type Biz, type Shape } from "@/lib/plan";
import { savePick, shapeLabel, TONE_LABEL, type PlanTone } from "@/lib/plan-pick";
import { PlanSvg } from "@/components/planner/plan-svg";
import type { PlanScene } from "@/components/planner/plan-scene";

// 매장 배치 미리보기 — 업종·평수·모양을 고르면 그 크기의 매장이 3D 로 세워진다.
// 왜: 홈 첫 문장이 "포트폴리오만 봐서는 감이 안 오시죠?"인데 정작 감을 잡게 해 주는 것이 없었다(2026-12-26).
// 첫 화면 속도를 지키려고 three.js 는 이 자리가 화면 가까이 왔을 때만 받는다. 그 전과 3D 를 못 돌리는 기기에서는 평면도가 보인다.

const SIZES = [10, 15, 20, 30, 40];
const chip = (on: boolean) =>
  cn(
    "inline-flex h-11 items-center border px-3.5 text-[14px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
    on ? "border-foreground bg-foreground text-background" : "border-[#ccc] bg-background hover:border-foreground"
  );

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-2 text-[13px] leading-none text-[#555]">{label}</p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

export function Planner({
  biz: firstBiz = "cafe",
  pyeong: firstPyeong = 15,
  lockBiz = false,
  place,
}: {
  biz?: Biz;
  pyeong?: number;
  lockBiz?: boolean; // 업종 페이지에서는 업종을 고정한다
  place: string; // 측정용 — home·plan·interior
}) {
  const router = useRouter();
  const [biz, setBiz] = useState<Biz>(firstBiz);
  const [pyeong, setPyeong] = useState(firstPyeong);
  const [shape, setShape] = useState<Shape>("deep");
  const [tone, setTone] = useState<PlanTone>("wood");
  const [view, setView] = useState<"3d" | "flat">("3d");
  const [ready, setReady] = useState(false);
  const [near, setNear] = useState(false);
  const [failed, setFailed] = useState(false);

  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<PlanScene | null>(null);
  const usedRef = useRef(false);

  const plan = useMemo(() => makePlan(biz, pyeong, shape), [biz, pyeong, shape]);
  const planRef = useRef({ plan, tone });
  planRef.current = { plan, tone };
  const bizName = BIZ.find((b) => b.id === biz)!.name;

  // 약한 기기·움직임 줄이기 설정이면 평면도로 시작한다(원하면 3D 버튼으로 볼 수 있다).
  useEffect(() => {
    if (!canRun3D()) setView("flat");
    const el = boxRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const load = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          load.disconnect();
        }
      },
      { rootMargin: "500px 0px" }
    );
    load.observe(el);
    const seen = new IntersectionObserver(([e]) => sceneRef.current?.setActive(e.isIntersecting), { rootMargin: "80px 0px" });
    seen.observe(el);
    return () => {
      load.disconnect();
      seen.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!near || view !== "3d" || failed || sceneRef.current) return;
    let gone = false;
    import("@/components/planner/plan-scene")
      .then(({ mountPlanScene }) => {
        if (gone || !canvasRef.current) return;
        const sc = mountPlanScene(canvasRef.current, { still: prefersReducedMotion() });
        sceneRef.current = sc;
        sc.setPlan(planRef.current.plan, planRef.current.tone);
        setReady(true);
      })
      .catch(() => {
        if (gone) return;
        setFailed(true);
        setView("flat");
      });
    return () => {
      gone = true;
    };
  }, [near, view, failed]);

  useEffect(() => {
    sceneRef.current?.setPlan(plan, tone);
  }, [plan, tone]);

  useEffect(() => {
    const onResize = () => sceneRef.current?.resize();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  function used(what: string) {
    if (usedRef.current) return;
    usedRef.current = true;
    track("planner_use", { place, first: what });
  }

  function apply() {
    savePick({ biz, pyeong, shape, tone });
    track("planner_apply", { place, biz, pyeong });
    const form = document.getElementById("apply");
    if (!form) {
      router.push("/#apply");
      return;
    }
    if (window.__lenis) {
      window.__lenis.resize();
      window.__lenis.scrollTo(form, { offset: -80 });
    } else form.scrollIntoView({ block: "start" });
  }

  const show3d = view === "3d" && ready;

  return (
    <div className="space-y-6 md:grid md:gap-10 md:space-y-0 md:grid-cols-[minmax(0,1fr)_320px]">
      {/* 휴대폰에서는 그림이 위에 붙어 있어야 평수를 누를 때 매장이 바뀌는 게 보인다 */}
      <div className="sticky top-16 z-10 bg-background pb-2 md:static md:pb-0">
        <div ref={boxRef} className="relative h-[260px] w-full overflow-hidden bg-[#f3f1ee] md:h-[560px]">
          <div className={cn("absolute inset-0 bg-white p-3 pt-14 md:p-6 md:pt-14", show3d && "invisible")}>
            <PlanSvg plan={plan} title={`${bizName} ${pyeong}평 평면도 예시, ${planCount(plan)}`} className="mx-auto h-full w-full" />
          </div>
          <canvas
            ref={canvasRef}
            aria-hidden
            className={cn("absolute inset-0 h-full w-full cursor-grab touch-pan-y active:cursor-grabbing", !show3d && "pointer-events-none opacity-0")}
          />
          <div className="absolute left-0 top-0 flex" role="group" aria-label="보기 방식">
            {(["3d", "flat"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => {
                  setView(v);
                  if (v === "3d") setFailed(false);
                  used(`view_${v}`);
                }}
                className={cn("h-11 px-4 text-[13px]", view === v ? "bg-foreground text-background" : "bg-white text-foreground")}
              >
                {v === "3d" ? "3D" : "평면도"}
              </button>
            ))}
          </div>
          {show3d && (
            <div className="absolute right-0 top-0 flex">
              {[-1, 1].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sceneRef.current?.turn(s * 0.45)}
                  aria-label={s < 0 ? "왼쪽에서 보기" : "오른쪽에서 보기"}
                  className="h-11 w-11 bg-white text-[17px] hover:bg-secondary"
                >
                  {s < 0 ? "←" : "→"}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <p className="!mt-0 text-[12.5px] leading-[1.7] text-[#666] md:col-start-1 md:row-start-2 md:!-mt-8">
        {show3d ? "옆으로 끌면 돌아갑니다. " : ""}치수를 넣어 그린 예시 배치입니다. 실제 도면은 기둥·급배수·출입구 위치에 따라 달라집니다.
      </p>

      <div className="grid content-start gap-6 md:col-start-2 md:row-span-2 md:row-start-1">
        <div aria-live="polite">
          <p className="text-[13px] text-[#666]">
            {bizName} · {shapeLabel(shape)}
          </p>
          <p className="mt-1 text-[34px] font-bold leading-none tracking-[-0.03em] md:text-[44px]">{pyeong}평</p>
          <p className="mt-3 text-[17px] font-bold">{planCount(plan)}</p>
          <p className="mt-1 text-[13px] text-[#666]">
            약 {Math.round(plan.area)}㎡ · 가로 {plan.W.toFixed(1)}m × 깊이 {plan.D.toFixed(1)}m
          </p>
        </div>

        {!lockBiz && (
          <Group label="업종">
            {BIZ.map((b) => (
              <button key={b.id} type="button" aria-pressed={biz === b.id} className={chip(biz === b.id)} onClick={() => { setBiz(b.id); used("biz"); }}>
                {b.name}
              </button>
            ))}
          </Group>
        )}

        <div>
          <Group label="평수">
            {SIZES.map((n) => (
              <button key={n} type="button" aria-pressed={pyeong === n} className={cn(chip(pyeong === n), "px-3")} onClick={() => { setPyeong(n); used("size"); }}>
                {n}평
              </button>
            ))}
          </Group>
          <input
            type="range"
            min={MIN_P}
            max={MAX_P}
            step={1}
            value={pyeong}
            aria-label="평수"
            aria-valuetext={`${pyeong}평`}
            onChange={(e) => { setPyeong(Number(e.target.value)); used("size"); }}
            className="mt-3 h-8 w-full accent-[#111]"
          />
        </div>

        <Group label="매장 모양">
          {(["deep", "wide"] as Shape[]).map((s) => (
            <button key={s} type="button" aria-pressed={shape === s} className={chip(shape === s)} onClick={() => { setShape(s); used("shape"); }}>
              {s === "wide" ? "가로로 넓은" : "안으로 깊은"}
            </button>
          ))}
        </Group>

        <Group label="분위기">
          {(Object.keys(TONE_LABEL) as PlanTone[]).map((t) => (
            <button key={t} type="button" aria-pressed={tone === t} className={chip(tone === t)} onClick={() => { setTone(t); used("tone"); }}>
              {TONE_LABEL[t]}
            </button>
          ))}
        </Group>

        <div>
          <button
            type="button"
            onClick={apply}
            className="block w-full bg-primary py-[15px] text-center text-[15px] font-semibold text-primary-foreground hover:bg-primary/85"
          >
            이 크기로 인테리어 상담 신청
          </button>
          <p className="mt-2 text-center text-[13px] text-muted-foreground">고른 내용이 상담 신청에 그대로 담깁니다.</p>
        </div>
      </div>
    </div>
  );
}
