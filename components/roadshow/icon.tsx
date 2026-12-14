const icons = {
  download: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  home: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  demos: "M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",
  playbooks: "M5 3h15v18H5zM3 7h4m-4 5h4m-4 5h4M11 8h5m-5 4h3",
  presentations: "M2 4h20v13H2zM12 17v4m-4 0h8M10 8l5 2.6-5 2.6z",
  skills: "M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2M4 2v4M2 4h4",
  people:
    "M3 20v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2M5.5 7a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0M16 4q6 3 0 6m1 4q4 1 4 6",
  learn: "M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1zM12 6v14",
  saved: "M5 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-5-7 5z",
  search: "M3 10.5a7.5 7.5 0 1 0 15 0 7.5 7.5 0 1 0-15 0M16 16l5 5",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  back: "M20 12H4m6-6-6 6 6 6",
  out: "M5 19 19 5M6 5h13v13",
  down: "M6 9l6 6 6-6",
  menu: "M3 6h18M3 12h18M3 18h18",
  close: "M5 5l14 14M5 19 19 5",
  clock: "M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M12 6v6l4 2",
  pin: "M20 10Q20 15 12 22Q4 15 4 10a8 8 0 1 1 16 0M9 10a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
  list: "M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1",
  check: "M4 12l5 5 11-11",
  filter: "M3 6h4m4 0h10M3 17h10m4 0h4M7 4h4v4H7zM13 15h4v4h-4z",
  copy: "M9 9h11v12H9zM5 15H3V3h11v2",
};
export type IconName = keyof typeof icons;
export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.75"
      aria-hidden="true"
    >
      <path d={icons[name]} />
    </svg>
  );
}
