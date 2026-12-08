import Storefront from "@/components/Storefront";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "كل الكروت المتوفرة",
  description: "كروت شحن ليبيانا والمدار وLTT، كروت الألعاب والمتاجر والاشتراكات المتوفرة في ليبيا.",
};

/** Same public website as the home page (kept so links already shared keep working). */
export default function Catalog({ searchParams }) {
  return <Storefront searchParams={searchParams} base="/catalog" />;
}
