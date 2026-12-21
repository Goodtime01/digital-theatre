import { ImageResponse } from "next/og";

export async function GET(
  _req: Request,
  context: { params: Promise<{ file: string }> }
) {
  const { file } = await context.params;
  const px = file.includes("512") ? 512 : 192;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#059669",
        }}
      >
        <svg width={px} height={px} viewBox="0 0 192 192">
          <rect width="192" height="192" fill="#059669" />
          <path
            d="M52 46h28v38h32V46h28v100h-28v-38H80v38H52V46z"
            fill="#ffffff"
          />
        </svg>
      </div>
    ),
    { width: px, height: px }
  );
}