import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { referenceMarkup } from "@/components/site/reference-markup";
import host from "@/assets/host.webp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ґрунь — дім з чаном і ватрою в Колочаві" },
      { name: "description", content: "Весь дім для 18 гостей у Карпатах. Ґрунь, Колочава та господар Василь Гайдук." },
      { property: "og:title", content: "Ґрунь — свій простір у серці Карпат" },
      { property: "og:description", content: "Дім з чаном і ватрою в Колочаві, Закарпаття." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  useEffect(() => {
    // This isolated DOM island preserves the reference's frame-by-frame engine.
    // React owns only its container; the scene engine owns everything inside it.
    const script = document.createElement("script");
    script.type = "module";
    script.src = "/reference-runtime/main.js";
    document.body.append(script);
    return () => { script.remove(); };
  }, []);
  return <div id="reference-site" dangerouslySetInnerHTML={{ __html: referenceMarkup.replaceAll("/__host_portrait__", host) }} />;
}
