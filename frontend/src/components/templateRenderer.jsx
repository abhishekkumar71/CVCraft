import React from "react";
import ModernTemplate from "./templates/modernTemplate";
import ClassicTemplate from "./templates/classicTemplate";
import MinimalTemplate from "./templates/minimalTemplate";
import CreativeTemplate from "./templates/creativeTemplate";

export default function TemplateRenderer({ resume }) {
  const tpl = resume.template || "modern";
  switch (tpl) {
    case "classic":
      return <ClassicTemplate data={resume} />;
    case "minimal":
      return <MinimalTemplate data={resume} />;
    case "creative":
      return <CreativeTemplate data={resume} />;
    case "modern":
    default:
      return <ModernTemplate data={resume} />;
  }
}
