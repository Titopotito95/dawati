import Storefront from "@/components/Storefront";
import { STORE_NAME } from "@/lib/brand";

export const dynamic = "force-dynamic";

export const metadata = {
  title: `${STORE_NAME} — كروت شحن وألعاب في ليبيا`,
  description: "كروت شحن ليبيانا والمدار وLTT، قنوات الرياضة، الألعاب، المتاجر والاشتراكات في ليبيا.",
};

export default function Home({ searchParams }) {
  return <Storefront searchParams={searchParams} base="/" />;
}
