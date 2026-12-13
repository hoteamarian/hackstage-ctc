"use client";

import { useCallback, useMemo, useState } from "react";
import { huntZone } from "@/data/hunt";
import { distanceM } from "@/data/map";
import type { Sponsor } from "@/data/missions";
import { sponsorOf, useCatalog } from "@/components/catalog/catalog-store";
import { getLocation } from "@/components/map/locations";
import type { RouteTarget } from "@/components/map/RouteMap";
import type { MapPoint } from "@/components/map/use-simulated-walk";
import { setAdult, usePass } from "@/components/pass/pass-store";
import { Segmented } from "@/components/ui/segmented";
import { HuntPanel } from "./HuntPanel";
import { HuntZone } from "./HuntZone";
import { MissionDetail } from "./MissionDetail";
import { MissionList } from "./MissionList";
import { MissionPin } from "./MissionPin";
import { RewardDialog } from "./RewardDialog";
import { useLiveMissions } from "./live-missions";

export type MissionsMode = "missions" | "hunt";

const MODE_OPTIONS: { value: MissionsMode; label: string }[] = [
  { value: "missions", label: "Misiuni" },
  { value: "hunt", label: "Treasure hunt" },
];

interface Walk {
  walking: boolean;
  begin: () => void;
  stop: () => void;
}

interface Reward {
  /** A mission's dialog says "Misiune făcută" over its title (an imperative); the hunt's keeps its own name. */
  kind: "mission" | "hunt";
  title: string;
  coins: number;
  sponsor: Sponsor | null;
  voucher: string | null;
}

/**
 * Misiuni and Treasure hunt as a layer of the fan's map: their pins, the place to walk to and the card. The map, the
 * fan's position and the walk stay the map's (MapScreen): `retarget` stops the walk before the target changes,
 * `focusOn` and `clearFocus` move the map. Off (`active` false), the layer shows and asks for nothing.
 *
 * The missions are the organizer's catalog (editable, `useCatalog`) and, first, the live ones: the quests the organizer
 * has running tonight (`useLiveMissions`). A sponsor's mission shows how full its place is (`loadStates`).
 */
export function useMissionsLayer({
  active,
  mode,
  onModeChange,
  pos,
  walk,
  retarget,
  focusOn,
  clearFocus,
}: {
  active: boolean;
  mode: MissionsMode;
  onModeChange: (next: MissionsMode) => void;
  pos: MapPoint;
  walk: Walk;
  retarget: () => void;
  focusOn: (p: MapPoint, radiusM?: number) => void;
  clearFocus: () => void;
}) {
  const { missions, adult, hunt, coins } = usePass();
  const { missions: catalogMissions, hunt: catalogHunt } = useCatalog();
  const { liveMissions, liveInfo, loadStates } = useLiveMissions();
  const allMissions = useMemo(
    () => [...liveMissions, ...catalogMissions],
    [catalogMissions, liveMissions],
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reward, setReward] = useState<Reward | null>(null);

  // Off the map, the open mission is forgotten: the list comes back first.
  if (!active && selectedId !== null) {
    setSelectedId(null);
  }

  const selectedMission = useMemo(
    () =>
      active && mode === "missions" && selectedId
        ? (allMissions.find((m) => m.id === selectedId) ?? null)
        : null,
    [active, allMissions, mode, selectedId],
  );
  // The open mission is gone (a live one ended, the organizer deleted it): back to the list.
  if (active && mode === "missions" && selectedId !== null && selectedMission === null) {
    setSelectedId(null);
    clearFocus();
  }
  const selectedLoc = useMemo(
    () => (selectedMission ? getLocation(selectedMission.placeId) : null),
    [selectedMission],
  );

  const currentHuntStep =
    active && mode === "hunt" && hunt.started && !hunt.finished
      ? (catalogHunt.steps[hunt.step] ?? null)
      : null;

  const currentZone = useMemo(
    () => (currentHuntStep ? huntZone(currentHuntStep, hunt.hint) : null),
    [currentHuntStep, hunt.hint],
  );

  const chaseTarget = useMemo<MapPoint | null>(() => {
    if (!active) return null;
    if (mode === "hunt") {
      return currentZone ? { x: currentZone.x, y: currentZone.y } : null;
    }
    return selectedLoc ? { x: selectedLoc.x, y: selectedLoc.y } : null;
  }, [active, currentZone, mode, selectedLoc]);

  // Each new clue (and its hint) frames its zone.
  const huntKey =
    currentHuntStep && currentZone ? `${hunt.started}-${hunt.step}-${hunt.hint}` : null;
  const [prevHuntKey, setPrevHuntKey] = useState<string | null>(null);
  if (huntKey !== prevHuntKey) {
    setPrevHuntKey(huntKey);
    if (huntKey && currentHuntStep && currentZone) {
      const radiusM = currentHuntStep.radiusM * (hunt.hint ? 0.5 : 1) * 1.3;
      focusOn({ x: currentZone.x, y: currentZone.y }, radiusM);
    } else if (!huntKey && active && mode === "hunt") {
      clearFocus();
    }
  }

  const changeMode = useCallback(
    (next: MissionsMode) => {
      if (next === mode) return;
      setSelectedId(null);
      onModeChange(next);
    },
    [mode, onModeChange],
  );

  const selectMission = useCallback(
    (id: string) => {
      retarget();
      setSelectedId(id);
      const mission = allMissions.find((item) => item.id === id);
      const loc = mission ? getLocation(mission.placeId) : null;
      if (loc) {
        focusOn(loc);
      }
    },
    [allMissions, focusOn, retarget],
  );

  const handleBack = useCallback(() => {
    retarget();
    setSelectedId(null);
    clearFocus();
  }, [clearFocus, retarget]);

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
    if (!active) return null;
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
      .filter((m) => m.id !== selectedId)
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
    active,
    adult,
    allMissions,
    catalogHunt.steps,
    currentZone,
    foundCount,
    hunt.step,
    liveInfo,
    loadStates,
    missions,
    mode,
    selectMission,
    selectedId,
  ]);

  const missionDistM = selectedLoc ? distanceM(pos, selectedLoc) : Infinity;

  const huntHiddenLoc = currentHuntStep ? getLocation(currentHuntStep.placeId) : null;
  const huntDistM = huntHiddenLoc ? distanceM(pos, huntHiddenLoc) : Infinity;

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
      onChange={changeMode}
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
        walk={walk}
        onFinished={(earned, voucher) =>
          setReward({
            kind: "hunt",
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
        loadState={loadStates[selectedMission.id]}
        liveInfo={liveInfo[selectedMission.id]}
        from={pos}
        walk={walk}
        distanceM={missionDistM}
        status={detailStatus}
        onBack={handleBack}
        onReward={(r) => setReward({ kind: "mission", ...r })}
      />
    ) : (
      <MissionList
        missions={catalogMissions}
        liveMissions={liveMissions}
        liveInfo={liveInfo}
        loadStates={loadStates}
        statuses={missions}
        adult={adult}
        from={pos}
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

  // The same object while the reward stays: the dialog counts the coins up only for the reward it was given.
  const dialogReward = useMemo(
    () => (reward ? { kind: reward.kind, title: reward.title, coins: reward.coins } : null),
    [reward],
  );

  // Outside the layer: a reward won just before the fan closed it still shows.
  const overlay = (
    <RewardDialog
      reward={dialogReward}
      sponsor={reward?.sponsor ?? null}
      voucher={reward?.voucher ?? null}
      onClose={() => setReward(null)}
    />
  );

  return {
    chaseTarget,
    target,
    extraMarkers,
    cardTop,
    cardBody,
    collapsedLabel,
    /** What the card shows: a new mission, the list or the hunt opens the card again on a phone. */
    cardKey: mode === "hunt" ? "hunt" : (selectedMission?.id ?? "missions"),
    overlay,
  };
}
