/**
 * BlockRendererClient — Client-side equivalent of BlockRenderer.
 *
 * Used by LivePageEditor for real-time preview of blocks.
 * Unlike the server-side BlockRenderer, this renders CardsBlockPreview
 * instead of the async CardsBlock (which requires DB access).
 */
"use client";

import type {
  PageBlock,
  HeroBlockData,
  GalleryBlockData,
  TextBlockData,
  SpecsBlockData,
  TagsBlockData,
  CTAButtonBlockData,
  CardsBlockData,
  EmbedBlockData,
} from "@/lib/blocks";
import { HeroBlock } from "./HeroBlock";
import { GalleryBlock } from "./GalleryBlock";
import { TextBlock } from "./TextBlock";
import { SpecsBlock } from "./SpecsBlock";
import { TagsBlock } from "./TagsBlock";
import { CTAButton } from "./CTAButton";
import { CardsBlockPreview } from "./CardsBlockPreview";
import { EmbedBlock } from "./EmbedBlock";

interface BlockRendererClientProps {
  blocks: PageBlock[];
}

/**
 * Renders all blocks for a page in order.
 * Uses CardsBlockPreview (placeholder) instead of the async CardsBlock.
 */
export function BlockRendererClient({ blocks }: BlockRendererClientProps) {
  if (!blocks || blocks.length === 0) return null;

  const sorted = [...blocks].sort((a, b) => a.order - b.order);

  return (
    <div className="flex flex-col gap-8">
      {sorted.map((block) => (
        <BlockSwitch key={block.id} block={block} />
      ))}
    </div>
  );
}

/** Internal switch — renders the correct component for a single block type. */
function BlockSwitch({ block }: { block: PageBlock }) {
  switch (block.type) {
    case "hero":
      return <HeroBlock data={block.data as HeroBlockData} />;
    case "gallery":
      return <GalleryBlock data={block.data as GalleryBlockData} />;
    case "text":
      return <TextBlock data={block.data as TextBlockData} />;
    case "specs":
      return <SpecsBlock data={block.data as SpecsBlockData} />;
    case "tags":
      return <TagsBlock data={block.data as TagsBlockData} />;
    case "cta":
      return <CTAButton data={block.data as CTAButtonBlockData} />;
    case "cards":
      return <CardsBlockPreview data={block.data as CardsBlockData} />;
    case "embed":
      return <EmbedBlock data={block.data as EmbedBlockData} />;
    default:
      return null;
  }
}
