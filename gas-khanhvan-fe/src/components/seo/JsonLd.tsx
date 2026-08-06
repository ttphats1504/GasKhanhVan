import Head from "next/head";

type Props = {
  data: Record<string, unknown> | Record<string, unknown>[];
};

/** Server-visible JSON-LD in document head */
export default function JsonLd({ data }: Props) {
  return (
    <Head>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
      />
    </Head>
  );
}