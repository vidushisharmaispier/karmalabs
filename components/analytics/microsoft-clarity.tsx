import Script from "next/script";

/**
 * Microsoft Clarity (session recordings and heatmaps).
 *
 * Your project ID is in Clarity under Settings → Setup. It loads on the live
 * site only (production builds, like Vercel), so local testing with
 * `npm run dev` doesn't add visits to your Clarity data.
 */
export const CLARITY_PROJECT_ID = "zxwg0tpvta";

export function MicrosoftClarity() {
  if (process.env.NODE_ENV !== "production" || !CLARITY_PROJECT_ID) return null;
  return (
    <Script id="microsoft-clarity" strategy="afterInteractive">
      {`(function(c,l,a,r,i,t,y){
    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window, document, "clarity", "script", ${JSON.stringify(CLARITY_PROJECT_ID)});`}
    </Script>
  );
}
