import Image from "next/image";
import Link from "next/link";
import { cn } from "@/app/helper/util";
import LandingNavigation from "./LandingNavigation";
import HeroExploreLink from "./HeroExploreLink";
import LandingMotionObserver from "./LandingMotionObserver";

const landingImages = {
  hero: "/landing%20page/pexels-fredvlazco-35334508.jpg",
  about: "/landing%20page/navbarImage.jpg",
  galleryTeam: "/landing%20page/pexels-laura-rincon-318039951-16378313.jpg",
  galleryAction: "/landing%20page/pexels-franco-monsalvo-252430633-29388472.jpg",
  galleryGoal: "/landing%20page/pexels-franco-monsalvo-252430633-29388528.jpg",
};

const benefits = [
  {
    number: "01",
    title: "Main tanpa distraksi",
    description:
      "Lapangan indoor untuk laga seru, dari kick-off sampai peluit terakhir.",
  },
  {
    number: "02",
    title: "Booking lebih praktis",
    description:
      "Rencanakan sesi bermainmu dengan pilihan booking online atau langsung di arena.",
  },
  {
    number: "03",
    title: "Waktunya lebih fleksibel",
    description:
      "Mulai pukul 09.00 hingga 00.00 WITA. Atur waktu main yang pas untuk timmu.",
  },
];

const bookingSteps = [
  {
    number: "01",
    title: "Masuk atau daftar",
    description:
      "Mulai dari akunmu untuk melakukan booking secara online.",
  },
  {
    number: "02",
    title: "Tentukan jadwal",
    description:
      "Pilih lapangan dan waktu bermain yang sesuai dengan timmu.",
  },
  {
    number: "03",
    title: "Selesaikan booking",
    description:
      "Lanjutkan pembayaran, lalu bersiap untuk kick-off.",
  },
];

const questions = [
  {
    question: "Di mana lokasi Futsal Arena?",
    answer:
      "Temukan kami di Jln. Pendidikan No.40 Mataram. Ajak timmu dan sampai jumpa di arena!",
  },
  {
    question: "Jam berapa arena buka?",
    answer:
      "Jam operasional Futsal Arena adalah 09.00 WITA sampai 00.00 WITA. Pilih waktu bermain dalam jam operasional tersebut.",
  },
  {
    question: "Bagaimana cara booking lapangan?",
    answer:
      "Booking tersedia secara online maupun offline. Untuk online, masuk atau daftar, pilih jadwal, lalu selesaikan booking.",
  },
  {
    question: "Bisa booking langsung di lokasi?",
    answer:
      "Bisa. Datang langsung ke Futsal Arena untuk melakukan booking offline dan mengecek jadwal yang tersedia.",
  },
];

function SectionEyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p
      className={cn(
        "font-inter text-[10px] font-semibold uppercase tracking-[0.12em]",
        "text-(--color-lime)",
      )}
    >
      {children}
    </p>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  dark = false,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  dark?: boolean;
}) {
  return (
    <div
      data-reveal="up"
      className={cn(
        "flex flex-col gap-[12px] sm:flex-row sm:items-end sm:justify-between",
      )}
    >
      <div className={cn("max-w-[620px]")}>
        <SectionEyebrow>{eyebrow}</SectionEyebrow>
        <h2
          className={cn(
            "mt-[10px] font-inter text-[30px] font-extrabold leading-[1.08]",
            "tracking-[-0.03em] sm:text-[38px] lg:text-[44px]",
            dark ? "text-(--color-black)" : "text-white",
          )}
        >
          {title}
        </h2>
      </div>
      {description && (
        <p
          className={cn(
            "max-w-[250px] text-[13px] leading-[1.6] sm:text-right",
            dark ? "text-black/75" : "text-white/60",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}

export default function LandingPage() {
  return (
    <main className={cn("overflow-hidden bg-(--color-black-sec)")}>
      <LandingNavigation />
      <LandingMotionObserver />

      <section
        id="beranda"
        className={cn(
          "relative isolate min-h-[490px] scroll-mt-[108px] overflow-hidden",
          "lg:scroll-mt-[66px]",
          "sm:min-h-[590px] lg:min-h-[680px]",
        )}
      >
        <Image
          src={landingImages.hero}
          alt="Pemain futsal bersiap menguasai bola di lapangan"
          fill
          loading="eager"
          sizes="100vw"
          className={cn(
            "landing-hero-image absolute inset-0 -z-20 object-cover object-[50%_42%]",
          )}
        />
        <div
          className={cn(
            "absolute inset-0 -z-10",
            "bg-[linear-gradient(90deg,rgba(13,17,12,0.94)_0%,rgba(13,17,12,0.73)_42%,rgba(13,17,12,0.12)_100%)]",
            "after:absolute after:inset-0 after:bg-[linear-gradient(0deg,rgba(13,17,12,0.48)_0%,transparent_38%)]",
          )}
        />
        <div
          className={cn(
            "mx-auto flex min-h-[490px] max-w-[1320px] flex-col",
            "justify-center px-[20px] py-[54px] sm:min-h-[590px]",
            "sm:px-[34px] lg:min-h-[680px] lg:px-[52px]",
          )}
        >
          <div className={cn("max-w-[900px]")}>
            <div className="landing-hero-enter" data-enter-delay="1">
              <SectionEyebrow>
                Mataram’s home of futsal&nbsp; / &nbsp;est. for the game
              </SectionEyebrow>
            </div>
            <h1
              className={cn(
                "landing-hero-enter",
                "mt-[17px] font-inter text-[clamp(2.6rem,6.6vw,5rem)]",
                "font-extrabold leading-[0.99] tracking-[-0.055em] text-white",
              )}
              data-enter-delay="2"
            >
              Every Match Begins
              <br className={cn("hidden sm:block")} /> With a Dream
            </h1>
            <p
              className={cn(
                "landing-hero-enter",
                "mt-[20px] max-w-[480px] text-[14px] leading-[1.7]",
                "text-white/80 sm:text-[15px]",
              )}
              data-enter-delay="3"
            >
              Bawa timmu. Kuasai lapangan. Ciptakan momen terbaikmu.
              <br className={cn("hidden sm:block")} />
              Di Futsal Arena, setiap permainan punya cerita.
            </p>
            <div
              className={cn(
                "landing-hero-enter mt-[26px] flex flex-wrap items-center gap-[14px]",
              )}
              data-enter-delay="4"
            >
              <Link
                href="/beranda/booking"
                className={cn(
                  "landing-cta rounded-[8px] bg-(--color-lime)",
                  "px-[21px] py-[12px] text-[13px] font-bold text-black",
                  "transition-transform hover:-translate-y-0.5",
                )}
              >
                Booking lapangan <span aria-hidden="true">↗</span>
              </Link>
              <HeroExploreLink />
            </div>
          </div>
          <div
            data-reveal="up"
            data-reveal-delay="1"
            className={cn(
              "mt-auto flex flex-col gap-[8px] pt-[54px]",
              "text-[10px] text-white/75 sm:flex-row sm:items-center",
              "sm:justify-between sm:pt-[80px]",
            )}
          >
            <span className={cn("text-(--color-lime)")}>
              01 / THE GAME STARTS HERE
            </span>
            <span>Jln. Pendidikan No.40 Mataram</span>
            <span>09.00 WITA – 00.00 WITA</span>
          </div>
        </div>
      </section>

      <section
        id="tentang"
        className={cn(
          "scroll-mt-[108px] px-[20px] py-[68px]",
          "sm:px-[34px] sm:py-[88px] lg:scroll-mt-[66px]",
        )}
      >
        <div
          className={cn(
            "mx-auto grid max-w-[1216px] items-center gap-[35px]",
            "md:grid-cols-[0.92fr_1.08fr] md:gap-[55px] lg:gap-[76px]",
          )}
        >
          <figure data-reveal="left" className="landing-image-group">
            <div
              className={cn(
                "relative h-[260px] overflow-hidden rounded-[12px]",
                "sm:h-[360px] lg:h-[420px]",
              )}
            >
              <Image
                src={landingImages.about}
                alt="Pemain membawa bola melewati lapangan Futsal Arena"
                fill
                sizes="(max-width: 768px) 100vw, 45vw"
                className={cn(
                  "landing-image-zoom object-cover object-[50%_45%]",
                )}
              />
            </div>
            <figcaption className={cn("mt-[12px] text-[10px] text-white/65")}>
              <span className={cn("mr-[9px] text-(--color-lime)")}>
                BUKAN SEKADAR LAPANGAN.
              </span>
              Tempat cerita timmu dimulai.
            </figcaption>
          </figure>

          <div data-reveal="right" className={cn("flex flex-col gap-[17px]")}>
            <SectionEyebrow>01 / Tentang Futsal Arena</SectionEyebrow>
            <h2
              className={cn(
                "font-inter text-[34px] font-extrabold leading-[1.05]",
                "tracking-[-0.03em] text-white sm:text-[43px]",
              )}
            >
              Satu lapangan.
              <br />
              Banyak cerita.
            </h2>
            <p className={cn("max-w-[520px] text-[14px] leading-[1.8] text-white/65")}>
              Dari latihan rutin sampai laga penuh gengsi, Futsal Arena jadi
              tempat untuk berkumpul, bergerak, dan menikmati permainan bersama
              timmu.
            </p>
            <dl className={cn("mt-[4px] grid gap-[13px] text-[13px]")}>
              <div>
                <dt className={cn("text-[9px] font-semibold uppercase text-(--color-lime)")}>
                  Lokasi
                </dt>
                <dd className={cn("mt-[5px] text-white/85")}>
                  Jln. Pendidikan No.40 Mataram
                </dd>
              </div>
              <div>
                <dt className={cn("text-[9px] font-semibold uppercase text-(--color-lime)")}>
                  Jam operasional
                </dt>
                <dd className={cn("mt-[5px] text-white/85")}>
                  09.00 WITA – 00.00 WITA
                </dd>
              </div>
              <div>
                <dt className={cn("text-[9px] font-semibold uppercase text-(--color-lime)")}>
                  Reservasi
                </dt>
                <dd className={cn("mt-[5px] text-white/85")}>
                  Booking Online / Offline
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section
        id="fasilitas"
        className={cn(
          "scroll-mt-[108px] bg-[#121013] px-[20px] py-[68px]",
          "sm:px-[34px] sm:py-[84px] lg:scroll-mt-[66px]",
        )}
      >
        <div className={cn("mx-auto max-w-[1216px]")}>
          <SectionHeading
            eyebrow="02 / The arena experience"
            title="Datang. Main. Repeat."
            description="Fokus ke permainan. Nikmati setiap momennya."
          />
          <div className={cn("mt-[30px] grid gap-[14px] md:grid-cols-3")}>
            {benefits.map((benefit, index) => (
              <article
                key={benefit.number}
                data-reveal="up"
                data-reveal-delay={index + 1}
                className={cn(
                  "landing-hover-card rounded-[12px]",
                  "border border-white/[0.04] bg-[#1a1e16]",
                  "px-[20px] py-[21px] sm:px-[23px] sm:py-[25px]",
                )}
              >
                <span className={cn("text-[10px] font-semibold text-(--color-lime)")}>
                  {benefit.number}
                </span>
                <h3 className={cn("mt-[15px] font-inter text-[17px] font-bold text-white")}>
                  {benefit.title}
                </h3>
                <p className={cn("mt-[10px] text-[12px] leading-[1.7] text-white/55")}>
                  {benefit.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        id="galeri"
        className={cn(
          "scroll-mt-[108px] px-[20px] py-[68px]",
          "sm:px-[34px] sm:py-[88px] lg:scroll-mt-[66px]",
        )}
      >
        <div className={cn("mx-auto max-w-[1216px]")}>
          <SectionHeading
            eyebrow="03 / Moments on the court"
            title="Play With Heart, Win With Pride"
            description="Keringat. Tawa. Selebrasi. Ini cerita dari dalam lapangan."
          />
          <div className={cn("mt-[28px] grid gap-[14px] md:grid-cols-[1.5fr_0.8fr]")}>
            <figure data-reveal="left" className="landing-image-group">
              <div
                className={cn(
                  "relative h-[240px] overflow-hidden rounded-[10px]",
                  "sm:h-[340px] lg:h-[430px]",
                )}
              >
                <Image
                  src={landingImages.galleryTeam}
                  alt="Aksi pertandingan futsal bersama teman"
                  fill
                  sizes="(max-width: 768px) 100vw, 65vw"
                  className={cn(
                    "landing-image-zoom object-cover object-[50%_44%]",
                  )}
                />
              </div>
              <figcaption className={cn("mt-[10px] text-[9px] text-(--color-lime)")}>
                01 / SEMANGAT YANG TIDAK PERNAH PADAM
              </figcaption>
            </figure>
            <div
              data-reveal="right"
              className={cn(
                "grid grid-cols-2 gap-[12px] md:h-[430px]",
                "md:grid-cols-1 md:grid-rows-2",
              )}
            >
              <div
                className={cn(
                  "relative h-[145px] overflow-hidden rounded-[10px]",
                  "sm:h-[200px] md:h-full",
                )}
              >
                <Image
                  src={landingImages.galleryAction}
                  alt="Pemain futsal menggiring bola di lapangan"
                  fill
                  sizes="(max-width: 768px) 50vw, 35vw"
                  className={cn(
                    "landing-image-zoom object-cover object-[50%_57%]",
                  )}
                />
              </div>
              <div
                className={cn(
                  "relative h-[145px] overflow-hidden rounded-[10px]",
                  "sm:h-[200px] md:h-full",
                )}
              >
                <Image
                  src={landingImages.galleryGoal}
                  alt="Penjaga gawang bersiap menghadapi serangan futsal"
                  fill
                  sizes="(max-width: 768px) 50vw, 35vw"
                  className={cn(
                    "landing-image-zoom object-cover object-[50%_78%]",
                  )}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        className={cn(
          "bg-(--color-lime) px-[20px] py-[58px] text-black",
          "sm:px-[34px] sm:py-[76px]",
        )}
      >
        <div className={cn("mx-auto max-w-[1216px]")}>
          <SectionHeading
            eyebrow="04 / Gampang mulainya"
            title="Dari grup chat ke lapangan."
            description="Jangan cuma “kapan main lagi?” Wujudkan rencana bareng timmu."
            dark
          />
          <div className={cn("mt-[30px] grid gap-[23px] md:grid-cols-3 md:gap-[30px]")}>
            {bookingSteps.map((step, index) => (
              <article
                key={step.number}
                data-reveal="up"
                data-reveal-delay={index + 1}
                className="landing-step"
              >
                <div className={cn("flex items-center gap-[10px]")}>
                  <span className={cn("text-[10px] font-semibold")}>{step.number}</span>
                  <span className={cn("h-px w-[34px] bg-black/40")} />
                </div>
                <h3 className={cn("mt-[13px] font-inter text-[17px] font-bold")}>
                  {step.title}
                </h3>
                <p className={cn("mt-[8px] max-w-[300px] text-[12px] leading-[1.7] text-black/70")}>
                  {step.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={cn("px-[20px] py-[68px] sm:px-[34px] sm:py-[88px]")}>
        <div
          className={cn(
            "mx-auto grid max-w-[1216px] gap-[32px]",
            "lg:grid-cols-[0.72fr_1.28fr] lg:gap-[80px]",
          )}
        >
          <div data-reveal="left">
            <SectionEyebrow>05 / Sebelum kick-off</SectionEyebrow>
            <h2
              className={cn(
                "mt-[11px] font-inter text-[31px] font-extrabold",
                "leading-[1.05] tracking-[-0.025em] text-white sm:text-[38px]",
              )}
            >
              Ada yang
              <br className={cn("hidden lg:block")} /> mau ditanya?
            </h2>
            <p className={cn("mt-[14px] max-w-[320px] text-[13px] leading-[1.7] text-white/55")}>
              Informasi singkat sebelum kamu dan tim turun ke lapangan.
            </p>
          </div>
          <div
            data-reveal="right"
            className={cn("divide-y divide-(--color-lime)/20")}
          >
            {questions.map((item) => (
              <details key={item.question} className={cn("group py-[15px]")}>
                <summary
                  className={cn(
                    "flex cursor-pointer list-none items-center justify-between",
                    "gap-[15px] font-inter text-[15px] font-bold text-white",
                    "marker:hidden [&::-webkit-details-marker]:hidden",
                  )}
                >
                  {item.question}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "shrink-0 text-[17px] text-(--color-lime)",
                      "transition-transform group-open:rotate-45",
                    )}
                  >
                    +
                  </span>
                </summary>
                <p className={cn("max-w-[690px] pt-[9px] text-[12px] leading-[1.7] text-white/55")}>
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>

        <div
          data-reveal="scale"
          className={cn(
            "relative isolate mx-auto mt-[62px] max-w-[1216px]",
            "overflow-hidden rounded-[14px] px-[22px] py-[35px]",
            "sm:px-[40px] sm:py-[48px] lg:px-[55px] lg:py-[62px]",
          )}
        >
          <Image
            src={landingImages.hero}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 90vw"
            className={cn(
              "landing-image-zoom absolute inset-0 -z-20 object-cover object-[50%_35%]",
            )}
          />
          <div
            className={cn(
              "absolute inset-0 -z-10 bg-black/75",
              "bg-[linear-gradient(90deg,rgba(10,12,9,0.88),rgba(10,12,9,0.42))]",
            )}
          />
          <SectionEyebrow>Your next match is waiting.</SectionEyebrow>
          <h2
            className={cn(
              "mt-[10px] max-w-[700px] font-inter text-[32px]",
              "font-extrabold leading-[1.05] tracking-[-0.03em] text-white",
              "sm:text-[42px] lg:text-[50px]",
            )}
          >
            Tim sudah siap.
            <br />
            Sekarang giliranmu.
          </h2>
          <p className={cn("mt-[12px] text-[13px] text-white/75")}>
            Amankan jadwal bermainmu dan buat laga berikutnya jadi cerita.
          </p>
          <Link
            href="/beranda/booking"
            className={cn(
              "landing-cta mt-[20px] inline-flex rounded-[8px]",
              "bg-(--color-lime)",
              "px-[17px] py-[10px] text-[12px] font-bold text-black",
              "transition-transform hover:-translate-y-0.5",
            )}
          >
            Ayo, booking sekarang <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>

      <footer className={cn("bg-[#121013] px-[20px] py-[42px] sm:px-[34px] sm:py-[56px]")}>
        <div
          className={cn(
            "mx-auto grid max-w-[1216px] gap-[35px]",
            "sm:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_1.1fr_0.7fr]",
          )}
        >
          <div data-reveal="up">
            <Link
              href="#beranda"
              className={cn("font-inter text-[24px] font-extrabold text-white")}
            >
              Futsal <span className={cn("italic text-(--color-lime)")}>Arena</span>
            </Link>
            <p className={cn("mt-[10px] max-w-[250px] text-[12px] leading-[1.7] text-white/55")}>
              Rumah untuk permainan, semangat, dan cerita timmu di Mataram.
            </p>
          </div>
          <div data-reveal="up" data-reveal-delay="1">
            <SectionEyebrow>Jelajahi</SectionEyebrow>
            <ul className={cn("mt-[12px] flex flex-col gap-[9px] text-[12px] text-white/75")}>
              <li><Link href="#beranda" className={cn("hover:text-(--color-lime)")}>Beranda</Link></li>
              <li><Link href="#tentang" className={cn("hover:text-(--color-lime)")}>Tentang kami</Link></li>
              <li><Link href="#fasilitas" className={cn("hover:text-(--color-lime)")}>Fasilitas</Link></li>
              <li><Link href="#galeri" className={cn("hover:text-(--color-lime)")}>Galeri</Link></li>
            </ul>
          </div>
          <div data-reveal="up" data-reveal-delay="2">
            <SectionEyebrow>Temui kami</SectionEyebrow>
            <p className={cn("mt-[12px] text-[12px] leading-[1.8] text-white/75")}>
              Jln. Pendidikan No.40
              <br />
              Mataram
              <br />
              09.00 WITA – 00.00 WITA
            </p>
          </div>
          <div data-reveal="up" data-reveal-delay="3">
            <SectionEyebrow>Stay connected</SectionEyebrow>
            <ul className={cn("mt-[12px] flex flex-col gap-[9px] text-[12px] text-white/75")}>
              <li><a href="https://instagram.com" target="_blank" rel="noreferrer" className={cn("hover:text-(--color-lime)")}>Instagram ↗</a></li>
              <li><a href="https://facebook.com" target="_blank" rel="noreferrer" className={cn("hover:text-(--color-lime)")}>Facebook ↗</a></li>
              <li><a href="https://twitter.com" target="_blank" rel="noreferrer" className={cn("hover:text-(--color-lime)")}>Twitter ↗</a></li>
            </ul>
          </div>
        </div>
        <div
          className={cn(
            "mx-auto mt-[40px] flex max-w-[1216px] flex-col gap-[8px]",
            "border-t border-white/10 pt-[15px] text-[9px] text-white/45",
            "sm:flex-row sm:items-center sm:justify-between",
          )}
        >
          <span>© Futsal Arena. All rights reserved.</span>
          <span className={cn("text-(--color-lime)")}>
            PLAY WITH HEART. WIN WITH PRIDE.
          </span>
        </div>
      </footer>
    </main>
  );
}
