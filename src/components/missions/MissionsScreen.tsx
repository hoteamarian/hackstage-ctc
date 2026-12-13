"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { huntZone } from "@/data/hunt";
import { distanceM } from "@/data/map";
import type { Sponsor } from "@/data/missions";
import { sponsorOf, useCatalog } from "@/components/catalog/catalog-store";
import { phaseOf } from "@/components/catalog/mission-schedule";
import { getLocation } from "@/components/map/locations";
import { RouteMap, type RouteTarget } from "@/components/map/RouteMap";
import { useChaseWalk } from "@/components/map/use-chase-walk";
import type { MapPoint } from "@/components/map/use-simulated-walk";
import { saveYou, useStoredYou } from "@/components/map/you-position";
import { setAdult, usePass } from "@/components/pass/pass-store";
import { Segmented } from "@/components/ui/segmented";
import { cn } from "@/lib/utils";
import { useFestival } from "@/store/festival";
import { HuntPanel } from "./HuntPanel";
import { HuntZone } from "./HuntZone";
import { MissionDetail } from "./MissionDetail";
import { MissionList } from "./MissionList";
import { MissionPin } from "./MissionPin";
import { RewardDialog } from "./RewardDialog";
import { useLiveMissions } from "./live-missions";

type ScreenMode = "missions" | "hunt";

const MODE_OPTIONS: { value: ScreenMode; label: string }[] = [
  { value: "missions", label: "Misiuni" },
  { value: "hunt", label: "Treasure hunt" },
];

export function MissionsScreen({
  className,
  initialMode = "missions",
}: {
  className?: string;
  initialMode?: ScreenMode;
} = {}) {
  const { missions, adult, hunt, coins } = usePass();
  const { missions: catalogMissions, hunt: catalogHunt } = useCatalog();
  const minute = useFestival((s) => s.minute);
  const { liveMissions, liveInfo, loadStates } = useLiveMissions();
  const visibleCatalogMissions = useMemo(
    () =>
      catalogMissions.filter((m) => {
        const phase = phaseOf(m, minute);
        return (
          phase === "active" ||
          phase === "upcoming" ||
          (phase === "ended" && missions[m.id] === "started")
        );
      }),
    [catalogMissions, minute, missions],
  );
  const allMissions = useMemo(
    () => [...liveMissions, ...visibleCatalogMissions],
    [liveMissions, visibleCatalogMissions],
  );

  const initialStart = useMemo<MapPoint>(() => {
    const loc = getLocation("intrare-nord");
    return loc ? { x: loc.x, y: loc.y } : { x: 50, y: 50 };
  }, []);

  const [mode, setMode] = useState<ScreenMode>(initialMode);
  const [start, setStart] = useState<MapPoint>(initialStart);
  const stored = useStoredYou();
  const [appliedStored, setAppliedStored] = useState(false);
  if (!appliedStored && stored) {
    setAppliedStored(true);
    setStart(stored);
  } else if (appliedStored && !stored) {
    setAppliedStored(false);
    setStart(initialStart);
  }
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reward, setReward] = useState<{
    title: string;
    coins: number;
    sponsor: Sponsor | null;
    voucher: string | null;
  } | null>(null);
  const [focusState, setFocusState] = useState<{
    seq: number;
    req: { key: number; x: number; y: number; radiusM?: number } | null;
  }>({ seq: 0, req: null });

  const focusOn = useCallback((p: MapPoint, radiusM?: number) => {
    setFocusState((prev) => {
      const key = prev.seq + 1;
      return { seq: key, req: { key, x: p.x, y: p.y, radiusM } };
    });
  }, []);

  const selectedMission = useMemo(
    () =>
      mode === "missions" && selectedId
        ? (allMissions.find((m) => m.id === selectedId) ?? null)
        : null,
    [allMissions, mode, selectedId],
  );
  if (mode === "missions" && selectedId !== null && selectedMission === null) {
    setSelectedId(null);
    setFocusState((prev) => (prev.req ? { seq: prev.seq, req: null } : prev));
  }
  const selectedLoc = useMemo(
    () => (selectedMission ? getLocation(selectedMission.placeId) : null),
    [selectedMission],
  );

  const currentHuntStep =
    mode === "hunt" && hunt.started && !hunt.finished
      ? (catalogHunt.steps[hunt.step] ?? null)
      : null;

  const currentZone = useMemo(
    () => (currentHuntStep ? huntZone(currentHuntStep, hunt.hint) : null),
    [currentHuntStep, hunt.hint],
  );

  const chaseTarget = useMemo<MapPoint | null>(() => {
    if (mode === "hunt") {
      return currentZone ? { x: currentZone.x, y: currentZone.y } : null;
    }
    return selectedLoc ? { x: selectedLoc.x, y: selectedLoc.y } : null;
  }, [currentZone, mode, selectedLoc]);

  const walk = useChaseWalk(start, chaseTarget);

  const latestPosRef = useRef(walk.pos);
  useEffect(() => {
    latestPosRef.current = walk.pos;
    const timer = window.setTimeout(() => {
      setAppliedStored(true);
      saveYou(walk.pos);
    }, 300);
    return () => {
      window.clearTimeout(timer);
    };
  }, [walk.pos]);

  useEffect(() => {
    return () => {
      saveYou(latestPosRef.current);
    };
  }, []);

  const huntKey =
    mode === "hunt" && hunt.started && !hunt.finished && currentHuntStep && currentZone
      ? `${hunt.started}-${hunt.step}-${hunt.hint}`
      : null;
  const [prevHuntKey, setPrevHuntKey] = useState<string | null>(null);
  if (huntKey !== prevHuntKey) {
    setPrevHuntKey(huntKey);
    if (huntKey && currentHuntStep && currentZone) {
      const radiusM = currentHuntStep.radiusM * (hunt.hint ? 0.5 : 1) * 1.3;
      focusOn({ x: currentZone.x, y: currentZone.y }, radiusM);
    } else if (!huntKey && mode === "hunt") {
      setFocusState((prev) => (prev.req ? { seq: prev.seq, req: null } : prev));
    }
  }

  const handleModeChange = useCallback(
    (next: ScreenMode) => {
      if (next === mode) return;
      if (walk.walking) walk.stop();
      setStart(walk.pos);
      setSelectedId(null);
      setFocusState((prev) => (prev.req ? { seq: prev.seq, req: null } : prev));
      setMode(next);
    },
    [mode, walk],
  );

  const selectMission = useCallback(
    (id: string) => {
      if (walk.walking) walk.stop();
      setStart(walk.pos);
      setSelectedId(id);
      const mission = allMissions.find((item) => item.id === id);
      const loc = mission ? getLocation(mission.placeId) : null;
      if (loc) {
        focusOn(loc);
      }
    },
    [allMissions, focusOn, walk],
  );

  const handleBack = useCallback(() => {
    if (walk.walking) walk.stop();
    setStart(walk.pos);
    setSelectedId(null);
    setFocusState((prev) => (prev.req ? { seq: prev.seq, req: null } : prev));
  }, [walk]);

  const target: RouteTarget | null = useMemo(() => {
    if (mode === "hunt") return null;
    if (!selectedMission || !selectedLoc) return null;
    return {
      key: selectedMission.id,
      name: selectedLoc.name,
      x: selectedLoc.x,
      y: selectedLoc.y,
      marker: (
        <MissionPin
          mission={selectedMission}
          x={selectedLoc.x}
          y={selectedLoc.y}
          selected
          done={missions[selectedMission.id] === "done"}
          locked={selectedMission.adultOnly && !adult}
          loadState={liveInfo[selectedMission.id] ? undefined : loadStates[selectedMission.id]}
          onSelect={() => selectMission(selectedMission.id)}
        />
      ),
    };
  }, [adult, liveInfo, loadStates, missions, mode, selectMission, selectedLoc, selectedMission]);

  const foundCount = hunt.finished ? catalogHunt.steps.length : hunt.started ? hunt.step : 0;

  const extraMarkers = useMemo(() => {
    if (mode === "hunt") {
      return (
        <>
          {currentZone && <HuntZone zone={currentZone} stepIndex={hunt.step} />}
          {catalogHunt.steps.slice(0, foundCount).map((step, idx) => {
            const loc = getLocation(step.placeId);
            if (!loc) return null;
            return (
              <span
                key={step.placeId}
                data-map-ui
                aria-label={`Pasul ${idx + 1} găsit: ${loc.name}`}
                style={{ left: `${loc.x}%`, top: `${loc.y}%` }}
                className="pointer-events-none absolute z-20 flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-background bg-brand-gold text-xs font-bold text-black shadow-sm"
              >
                {idx + 1}
              </span>
            );
          })}
        </>
      );
    }

    return allMissions
      .filter(
        (m) =>
          m.id !== selectedId &&
          (m.id.startsWith("live-") || phaseOf(m, minute) === "active"),
      )
      .map((m) => {
        const loc = getLocation(m.placeId);
        if (!loc) return null;
        return (
          <MissionPin
            key={m.id}
            mission={m}
            x={loc.x}
            y={loc.y}
            done={missions[m.id] === "done"}
            locked={m.adultOnly && !adult}
            loadState={liveInfo[m.id] ? undefined : loadStates[m.id]}
            onSelect={() => selectMission(m.id)}
          />
        );
      });
  }, [
    adult,
    allMissions,
    catalogHunt.steps,
    currentZone,
    foundCount,
    hunt.step,
    liveInfo,
    loadStates,
    minute,
    missions,
    mode,
    selectMission,
    selectedId,
  ]);

  const missionDistM = selectedLoc ? distanceM(walk.pos, selectedLoc) : Infinity;

  const huntHiddenLoc = currentHuntStep ? getLocation(currentHuntStep.placeId) : null;
  const huntDistM = huntHiddenLoc ? distanceM(walk.pos, huntHiddenLoc) : Infinity;

  const detailStatus = selectedMission
    ? missions[selectedMission.id] === "done"
      ? ("done" as const)
      : selectedMission.adultOnly && !adult
        ? ("locked" as const)
        : missions[selectedMission.id] === "started"
          ? ("started" as const)
          : ("available" as const)
    : null;

  const cardTop = (
    <Segmented
      options={MODE_OPTIONS}
      value={mode}
      onChange={handleModeChange}
      label="Mod"
      className="mx-0 shrink-0 px-0"
    />
  );

  const cardBody =
    mode === "hunt" ? (
      <HuntPanel
        hunt={hunt}
        coins={coins}
        distanceM={huntDistM}
        walk={{ walking: walk.walking, begin: walk.begin, stop: walk.stop }}
        onFinished={(earned, voucher) =>
          setReward({
            title: catalogHunt.title,
            coins: earned,
            sponsor: sponsorOf(catalogHunt.sponsorId),
            voucher,
          })
        }
      />
    ) : selectedMission && detailStatus ? (
      <MissionDetail
        mission={selectedMission}
        phase={
          selectedMission.id.startsWith("live-")
            ? "active"
            : phaseOf(selectedMission, minute)
        }
        loadState={loadStates[selectedMission.id]}
        liveInfo={liveInfo[selectedMission.id]}
        from={walk.pos}
        walk={{ walking: walk.walking, begin: walk.begin, stop: walk.stop }}
        distanceM={missionDistM}
        status={detailStatus}
        onBack={handleBack}
        onReward={setReward}
      />
    ) : (
      <MissionList
        missions={visibleCatalogMissions}
        liveMissions={liveMissions}
        liveInfo={liveInfo}
        loadStates={loadStates}
        statuses={missions}
        minute={minute}
        adult={adult}
        from={walk.pos}
        onSelect={selectMission}
        onFocusStand={(placeId) => {
          const loc = getLocation(placeId);
          if (loc) focusOn(loc);
        }}
        onAdultChange={setAdult}
      />
    );

  const collapsedLabel = useMemo(() => {
    if (mode === "hunt") {
      if (!hunt.started) return `Treasure hunt: ${catalogHunt.title}`;
      if (hunt.finished) return `${catalogHunt.title} e găsită`;
      return `Indiciul ${hunt.step + 1} din ${catalogHunt.steps.length}`;
    }
    const done = allMissions.filter((m) => missions[m.id] === "done").length;
    const available = allMissions.filter(
      (m) => missions[m.id] !== "done" && !(m.adultOnly && !adult),
    ).length;
    return `Misiuni: ${available} disponibile și ${done} făcute`;
  }, [
    adult,
    allMissions,
    catalogHunt.steps.length,
    catalogHunt.title,
    hunt.finished,
    hunt.started,
    hunt.step,
    missions,
    mode,
  ]);

  return (
    <div
      className={cn(
        "relative h-[calc(100dvh-var(--demo-band-h)-4rem-var(--tabbar-h))] w-full",
        className,
      )}
    >
      <RouteMap
        from={walk.pos}
        target={target}
        fill
        initialView="map"
        collapsible
        bodyCollapsible
        collapsedLabel={collapsedLabel}
        focus={focusState.req}
        extraMarkers={extraMarkers}
        cardTop={cardTop}
        cardBody={cardBody}
        cardClassName="max-h-[calc(100%-1.5rem)] overflow-hidden md:inset-x-auto md:left-4 md:bottom-4 md:w-[420px]"
        onMoveFrom={(p) => {
          if (walk.walking) walk.stop();
          setStart(p);
        }}
      />

      <RewardDialog
        reward={reward ? { title: reward.title, coins: reward.coins } : null}
        sponsor={reward?.sponsor ?? null}
        voucher={reward?.voucher ?? null}
        onClose={() => setReward(null)}
      />
    </div>
  );
}
