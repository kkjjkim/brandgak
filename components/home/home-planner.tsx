import Link from "next/link";
import { Planner } from "@/components/planner/planner";
import { PLAN_PAGES } from "@/lib/plan-pages";

// 홈 — 첫 문장 "감이 안 오시죠?"에 바로 답하는 자리. 내 업종·평수를 눌러 크기를 눈으로 본다(2026-12-26).
export function HomePlanner() {
  return (
    <section id="planner" className="container scroll-mt-20 pt-11 md:pt-24">
      <h2 className="text-[20px] font-bold tracking-[-0.02em] md:text-[28px]">우리 가게는 어느 정도 크기일까요?</h2>
      <p className="mb-6 mt-2 text-[15px] leading-[1.7] text-[#444] md:mb-9">
        업종과 평수를 누르면 좌석과 통로까지 넣은 매장이 3D로 그려집니다.
      </p>
      <Planner place="home" />
      <ul className="mt-6 flex flex-wrap gap-x-5">
        {PLAN_PAGES.map((p) => (
          <li key={p.biz}>
            <Link href={p.path} className="inline-block py-2 text-[14px] underline underline-offset-4">
              {p.h1}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
