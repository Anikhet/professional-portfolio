import type { Metadata } from "next";
import { FRAMES } from "@/data/site";
import SiteShell from "@/components/home/site-shell";
import FramesGrid from "@/components/home/frames-grid";

export const metadata: Metadata = { title: "Frames · Anikhet Mulky" };

export default function FramesPage() {
  return (
    <SiteShell
      title="Frames"
      description="Planets, the Moon and a few star fields, shot through my telescope. Click any photo to see it full size."
      active="/frames"
    >
      <FramesGrid frames={FRAMES} />
    </SiteShell>
  );
}
