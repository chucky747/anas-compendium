/**
 * BlockRenderer — Maps an array of PageBlock objects to their rendered components.
 * Sorts blocks by order, then renders each with the appropriate block component.
 * Used on public page views to render the page builder content.
 */
import type { PageBlock, HeroBlockData, GalleryBlockData, TextBlockData, SpecsBlockData, TagsBlockData, CTAButtonBlockData, CardsBlockData, EmbedBlockData } from "@/lib/blocks";
import { HeroBlock } from "./HeroBlock";
import { GalleryBlock } from "./GalleryBlock";
import { TextBlock } from "./TextBlock";
import { SpecsBlock } from "./SpecsBlock";
import { TagsBlock } from "./TagsBlock";
import { CTAButton } from "./CTAButton";
import { CardsBlock } from "./CardsBlock";
import { EmbedBlock } from "./EmbedBlock";

interface BlockRendererProps {
  blocks: PageBlock[];
}

/**
 * Renders all blocks for a page in order.
 * CardsBlock is async (fetches from DB), so it's wrapped.
 */
export function BlockRenderer({ blocks }: BlockRendererProps) {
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

/**
 * Internal switch — renders the correct component for a single block type.
 * Extracted so each can be a separate function and CardsBlock can be async.
 */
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
      return <CardsBlock data={block.data as CardsBlockData} />;
    case "embed":
      return <EmbedBlock data={block.data as EmbedBlockData} />;
    default:
      return null;
  }
}
