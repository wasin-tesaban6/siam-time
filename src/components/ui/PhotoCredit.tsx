import type { CommonsPhoto } from "@/data/types";
import { getMessages } from "@/i18n";
import { commonsPage } from "./commons";

export function PhotoCredit({ photo, className = "" }: { photo: CommonsPhoto; className?: string }) {
  const t = getMessages();
  return (
    <span className={className}>
      {t.location.photoBy}{" "}
      <a className="underline underline-offset-4" href={commonsPage(photo)} target="_blank" rel="noreferrer">
        {photo.author}
      </a>{" "}
      <a className="underline underline-offset-4" href={photo.licenseUrl} target="_blank" rel="noreferrer">
        {photo.license}
      </a>
    </span>
  );
}
