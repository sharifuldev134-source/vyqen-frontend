import type { Metadata } from "next";
import { SettingPolicyPage } from "@/components/SettingPolicyPage";

export const metadata: Metadata = {
  title: "Return Policy | VYQEN",
  description: "How returns, replacements and refunds work at VYQEN.",
};

export default function ReturnPolicyPage() {
  return (
    <SettingPolicyPage
      type="returns"
      eyebrow="Customer Care"
      title="Return Policy"
      intro="Every VYQEN lamp and stand is checked before it leaves our studio. If something isn't right, we'll make it right."
    />
  );
}
