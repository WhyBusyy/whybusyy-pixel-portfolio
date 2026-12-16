"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import PanelShell, { OutLink } from "@/components/panels/PanelShell";
import StreetMap from "@/components/StreetMap";
import {
  BEYOND_CODE,
  EMAIL,
  FACTS,
  GITHUB_URL,
  INTRO,
  PRINCIPLES,
  SKILLS,
} from "@/data/about";
import { ABOUT_TABS, PLACES, type Target } from "@/data/panels";
import { byLatest } from "@/data/period";
import { TRACKS, projectUrl } from "@/data/projects";
import { OSS_CONTRIBUTIONS, SIDE_PROJECTS } from "@/data/side";
import { WORKS, isWorkId, type WorkId } from "@/data/works";
import { STREET_H, STREET_W } from "@/game/art/layout";

interface Props {
  target: Target;
  solved: readonly WorkId[];
  onOpen: (target: Target) => void;
  onWarp: (target: Target) => void;
  onSolve: (id: WorkId) => void;
  onClose: () => void;
}

const FACE = (
  <Image src="/face.png" alt="" width={76} height={76} unoptimized className="panel-face" />
);

function WorkPanel({ target, solved, onOpen, onSolve, onClose }: Props) {
  const work = WORKS.find((w) => w.id === target.tab) ?? WORKS[0];
  const done = solved.includes(work.id);
  const steps = [
    { label: "문제", text: work.problem, kind: "problem" },
    { label: "판단", text: work.decision, kind: "decision" },
    { label: "결과", text: work.result, kind: "result" },
  ];
  return (
    <PanelShell
      title={work.title}
      subtitle={[work.place, work.period, work.proposed && "직접 기획"].filter(Boolean).join(" · ")}
      face={FACE}
      tabs={WORKS.map((w) => ({
        id: w.id,
        label: w.place,
        badge: solved.includes(w.id) ? "해결" : undefined,
      }))}
      tab={work.id}
      onSelect={(tab) => onOpen({ panel: "work", tab })}
      onClose={onClose}
      actions={
        <>
          {!done && (
            <button type="button" className="px-btn px-btn-blue" onClick={() => onSolve(work.id)}>
              해결하기
            </button>
          )}
          {work.slug && <OutLink href={projectUrl(work.slug)}>전체 과정 읽기</OutLink>}
        </>
      }
    >
      {steps.map((s) => (
        <section key={s.label} className="step">
          <h3 data-kind={s.kind}>{s.label}</h3>
          <p>{s.text}</p>
        </section>
      ))}
      <dl className="metrics">
        {work.metrics.map((m) => (
          <div key={m.label}>
            <dt>{m.label}</dt>
            <dd>{m.value}</dd>
          </div>
        ))}
      </dl>
    </PanelShell>
  );
}

function SidePanel({ target, onOpen, onClose }: Props) {
  const project = SIDE_PROJECTS.find((p) => p.id === target.tab) ?? SIDE_PROJECTS[0];
  return (
    <PanelShell
      title={project.title}
      subtitle={`오락실 · ${project.category}`}
      color="pink"
      gallery
      tabs={SIDE_PROJECTS.map((p) => ({ id: p.id, label: p.title }))}
      tab={project.id}
      onSelect={(tab) => onOpen({ panel: "side", tab })}
      onClose={onClose}
    >
      <div className="side-screen">
        <Image
          key={project.id}
          {...project.image}
          alt={`${project.title} 화면`}
          sizes="(min-width: 900px) 1040px, 100vw"
        />
      </div>
      <div className="side-text">
        <p>{project.description}</p>
        <p className="muted">{project.stack}</p>
        {project.links.length > 0 && (
          <div className="links">
            {project.links.map((l) => (
              <OutLink key={l.url} href={l.url}>
                {l.label}
              </OutLink>
            ))}
          </div>
        )}
      </div>
    </PanelShell>
  );
}

function OssPanel({ onClose }: Props) {
  return (
    <PanelShell
      title="오픈소스 기여"
      subtitle="게시판 · 병합된 PR"
      color="brown"
      onClose={onClose}
      actions={<OutLink href={GITHUB_URL}>GitHub 프로필</OutLink>}
    >
      <ul className="notes">
        {OSS_CONTRIBUTIONS.map((c) => (
          <li key={c.url}>
            <a href={c.url} target="_blank" rel="noopener noreferrer">
              {c.repo} #{c.pr}
            </a>
            <p>{c.summary}</p>
          </li>
        ))}
      </ul>
    </PanelShell>
  );
}

function AboutPanel({ target, onOpen, onClose }: Props) {
  const tab = ABOUT_TABS.find((t) => t.id === target.tab) ?? ABOUT_TABS[0];
  return (
    <PanelShell
      title="유병규"
      subtitle="프로덕트 엔지니어(프론트엔드)"
      color="brown"
      face={FACE}
      tabs={ABOUT_TABS}
      tab={tab.id}
      onSelect={(id) => onOpen({ panel: "about", tab: id })}
      onClose={onClose}
    >
      {tab.id === "intro" && (
        <>
          {INTRO.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <dl className="facts">
            {FACTS.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                {f.lines.map((line) => (
                  <dd key={line}>{line}</dd>
                ))}
              </div>
            ))}
          </dl>
        </>
      )}
      {tab.id === "how" &&
        PRINCIPLES.map((p) => (
          <section key={p.title}>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
          </section>
        ))}
      {tab.id === "skills" && (
        <>
          <p className="legend">
            <span className="chip chip-core">주로 쓰는 기술</span>
            <span className="chip">다룰 수 있는 기술</span>
          </p>
          <dl className="skills">
            {SKILLS.map((group) => (
              <div key={group.title}>
                <dt>{group.title}</dt>
                <dd>
                  {group.core.map((name) => (
                    <span key={name} className="chip chip-core">
                      {name}
                    </span>
                  ))}
                  {group.others.map((name) => (
                    <span key={name} className="chip">
                      {name}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </>
      )}
      {tab.id === "beyond" &&
        BEYOND_CODE.map((b) => (
          <section key={b.title}>
            <h3>{b.title}</h3>
            <p>{b.text}</p>
          </section>
        ))}
      {tab.id === "contact" && (
        <>
          <p>함께 풀 문제가 있다면 편하게 연락 주세요.</p>
          <a className="mail" href={`mailto:${EMAIL}`}>
            {EMAIL}
          </a>
          <div className="links">
            <OutLink href={`mailto:${EMAIL}`}>메일 보내기</OutLink>
            <OutLink href={GITHUB_URL}>GitHub</OutLink>
          </div>
          <p className="muted">서울 서대문구</p>
        </>
      )}
    </PanelShell>
  );
}

function ProjectsPanel({ onClose }: Props) {
  return (
    <PanelShell
      title="전체 프로젝트"
      subtitle="주식회사 루멘테라 · 2024년 5월 ~ 현재"
      color="blue"
      onClose={onClose}
    >
      {TRACKS.map((track) => (
        <section key={track.label}>
          <h3>{track.label}</h3>
          <ul className="projects">
            {[...track.items].sort(byLatest).map((item) => (
              <li key={item.title}>
                {item.slug ? (
                  <a href={projectUrl(item.slug)} target="_blank" rel="noopener noreferrer">
                    {item.title}
                  </a>
                ) : (
                  <span>{item.title}</span>
                )}
                <span className="muted">{item.period}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </PanelShell>
  );
}

const MAKING = [
  {
    title: "그래픽은 모두 코드로 그렸습니다",
    text: "건물과 캐릭터, 버스까지 이미지 파일 없이 Canvas API로 그렸습니다. 팔레트만 바꾸면 새로운 캐릭터를 추가할 수 있습니다.",
  },
  {
    title: "게임과 UI를 분리했습니다",
    text: "이동과 충돌 처리는 Phaser 4로, 메뉴와 정보 창은 React 19와 Next.js 16으로 구현했습니다. 텍스트는 모두 DOM 요소라 복사할 수 있고 스크린 리더로도 읽을 수 있습니다.",
  },
  {
    title: "폰트는 서브셋으로 줄였습니다",
    text: "Galmuri 폰트 네 종류에서 필요한 글자만 추출해 1.4MB를 53KB로 줄였습니다.",
  },
];

function MakingPanel({ onClose }: Props) {
  return (
    <PanelShell
      title="만든 방법"
      subtitle="픽셀 골목을 어떻게 만들었는지 소개합니다"
      color="ink"
      onClose={onClose}
      actions={
        <OutLink href="https://github.com/WhyBusyy/whybusyy-pixel-portfolio">코드 보기</OutLink>
      }
    >
      {MAKING.map((m) => (
        <section key={m.title}>
          <h3>{m.title}</h3>
          <p>{m.text}</p>
        </section>
      ))}
    </PanelShell>
  );
}

function MapPanel({ solved, onWarp, onClose }: Props) {
  const places = PLACES.map((p) => ({
    ...p,
    state: !isWorkId(p.target.tab) ? "info" : solved.includes(p.target.tab) ? "done" : "todo",
  }));
  return (
    <PanelShell
      title="골목 지도"
      subtitle="가고 싶은 곳을 누르면 바로 이동합니다"
      color="ink"
      onClose={onClose}
    >
      <div className="map">
        <StreetMap />
        {places.map((p) => (
          <button
            key={p.name}
            type="button"
            aria-label={`${p.name}, ${p.topic}`}
            data-state={p.state}
            data-above={p.above}
            style={
              {
                "--x": `${(p.x / STREET_W) * 100}%`,
                "--y": `${(p.y / STREET_H) * 100}%`,
              } as CSSProperties
            }
            onClick={() => onWarp(p.target)}
          >
            <span className="map-dot" aria-hidden="true" />
            <span className="map-name">
              {p.name}
              <small>{p.topic}</small>
            </span>
          </button>
        ))}
      </div>
      <p className="legend">
        <span data-state="todo">풀 문제</span>
        <span data-state="done">해결함</span>
        <span data-state="info">정보</span>
      </p>
      {/* 좁은 화면에서는 지도 위 이름표 대신 목록으로 고른다 */}
      <ul className="map-list">
        {places.map((p) => (
          <li key={p.name}>
            <button type="button" data-state={p.state} onClick={() => onWarp(p.target)}>
              {p.name}
              <small>{p.topic}</small>
            </button>
          </li>
        ))}
      </ul>
    </PanelShell>
  );
}

const PANELS = {
  work: WorkPanel,
  side: SidePanel,
  oss: OssPanel,
  about: AboutPanel,
  projects: ProjectsPanel,
  making: MakingPanel,
  map: MapPanel,
};

export default function Panel(props: Props) {
  const Current = PANELS[props.target.panel];
  return <Current {...props} />;
}
