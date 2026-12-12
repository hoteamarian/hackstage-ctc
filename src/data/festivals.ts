export interface Festival {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  ticketName: string;
  priceLei: number | null;
  xp: number;
  poster: string;
}

export const FESTIVAL_XP = 1250;

const RAW_FESTIVALS: Omit<Festival, "xp" | "poster">[] = [
  {
    id: "beach-please-2027",
    name: "BEACH, PLEASE! 2027",
    startDate: "2027-07-07",
    endDate: "2027-07-11",
    ticketName: "Bilet",
    priceLei: null,
  },
  {
    id: "galaxia-2027",
    name: "GALAXIA 2027",
    startDate: "2027-07-15",
    endDate: "2027-07-19",
    ticketName: "Faza 1",
    priceLei: 539,
  },
  {
    id: "nebula-x-2027",
    name: "NEBULA X 2027",
    startDate: "2027-07-22",
    endDate: "2027-07-25",
    ticketName: "Early Bird",
    priceLei: 199,
  },
  {
    id: "rock-days-2027",
    name: "Rock Days 2027",
    startDate: "2027-07-31",
    endDate: "2027-08-02",
    ticketName: "Faza 1",
    priceLei: 239,
  },
  {
    id: "k-pop-days-2027",
    name: "K-Pop Days 2027",
    startDate: "2027-08-06",
    endDate: "2027-08-08",
    ticketName: "Faza 1",
    priceLei: 439,
  },
  {
    id: "stardust-2027",
    name: "STARDUST 2027",
    startDate: "2027-08-13",
    endDate: "2027-08-16",
    ticketName: "Early Bird",
    priceLei: 199,
  },
  {
    id: "popcorn-days-2027",
    name: "Popcorn Days 2027",
    startDate: "2027-08-24",
    endDate: "2027-08-26",
    ticketName: "Bilet",
    priceLei: 119,
  },
  {
    id: "retrograde-2027",
    name: "RETROGRADE 2027",
    startDate: "2027-08-27",
    endDate: "2027-08-30",
    ticketName: "Acces anticipat membri",
    priceLei: 469,
  },
];

export const FESTIVALS: Festival[] = RAW_FESTIVALS.map((f) => ({
  ...f,
  xp: FESTIVAL_XP,
  poster: `/img/trophies/${f.id}.webp`,
}));
