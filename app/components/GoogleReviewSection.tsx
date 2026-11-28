const googleReviewUrl =
  "https://www.google.com/search?q=aswath+tvs&oq=aswath+tvs&gs_lcrp=EgZjaHJvbWUyBggAEEUYOTIGCAEQRRg8MgYIAhBFGD0yBggDEEUYPdIBCDM1ODRqMGo5qAIGsAIB&sourceid=chrome&source=chrome.ob&ie=UTF-8";

export default function GoogleReviewSection() {
  return (
    <section aria-labelledby="google-review-heading" className="bg-white px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-slate-200 bg-slate-50 p-6 sm:p-8 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DC4226]">
              Your feedback matters
            </p>
            <h2 id="google-review-heading" className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Enjoyed your experience at Aswatha TVS?
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
              Share your experience on Google and help other riders find their next TVS.
            </p>
            <div className="mt-4 flex items-center gap-3" aria-label="Rate your experience on Google">
              <span className="flex gap-1 text-xl leading-none text-amber-400" aria-hidden="true">
                {Array.from({ length: 5 }, (_, index) => (
                  <span key={index}>★</span>
                ))}
              </span>
              <span className="text-sm font-medium text-slate-700">Rate your experience on Google</span>
            </div>
          </div>
          <a
            href={googleReviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#183883] px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#0f2a5a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#183883] sm:w-auto"
          >
            Write a Google review
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
