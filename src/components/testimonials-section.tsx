"use client";

import Image from "next/image";
import { Star, BadgeCheck, Quote } from "lucide-react";

interface TestimonialItem {
  id: string;
  name: string;
  meta: string;
  hoodie: string;
  rating: number;
  image: string;
  alt: string;
  review: string;
  languageTag: "Hinglish" | "English";
}

const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "harsh-chaubey",
    name: "Harsh Chaubey",
    meta: "MBA 2nd Year • DTU",
    hoodie: "Daylight (Black)",
    rating: 5,
    image: "/images/testimonials/review-black-1.jpg",
    alt: "Harsh Chaubey wearing the Daylight black DTU hoodie",
    languageTag: "Hinglish",
    review:
      "Bhai honestly 400 GSM ka feel pehente hi pata lag jaata hai. Subah 8:30 ki class aur shaam ko OAT pe hawa mein bhi bilkul thand nahi lagti. Black pe maroon DTU print kaafi clean hai.",
  },
  {
    id: "aditya-sharma",
    name: "Aditya Sharma",
    meta: "COE 2nd Year • Hostel Resident",
    hoodie: "Daylight (Black)",
    rating: 5,
    image: "/images/testimonials/review-black-2.jpg",
    alt: "Aditya Sharma smiling in the Daylight jet-black hoodie",
    languageTag: "Hinglish",
    review:
      "Hostel wing mein 4 doston ne ek saath mangwayi thi—fitting ekdum proper aayi hai, na zyada tight na ajeeb baggy. Group order pe ₹100 off per hoodie bhi mil gaya, total worth it.",
  },
  {
    id: "ankit-mba",
    name: "Ankit",
    meta: "MBA 2nd Year • DTU",
    hoodie: "Classico (Off-White)",
    rating: 4,
    image: "/images/testimonials/review-cream-front.jpg",
    alt: "Ankit wearing the off-white DTU Delhi collegiate hoodie",
    languageTag: "English",
    review:
      "Was skeptical about fleece thickness before ordering, but the fabric actually holds warmth well without feeling bulky. The arched DTU crest looks sharp in person and doesn't feel cheap.",
  },
  {
    id: "pranav-me",
    name: "Pranav Verma",
    meta: "ME 3rd Year • Batch Order",
    hoodie: "Classico (Back Seal)",
    rating: 5,
    image: "/images/testimonials/review-cream-back.jpg",
    alt: "Back view of DTU student wearing the hoodie with DelTech University circular crest",
    languageTag: "Hinglish",
    review:
      "Piche wala DelTech seal aur lettering sabse best part hai—campus mein log dekh ke poochte hain kahan se liya. Ribbed cuffs aur pocket stitching kaafi strong hai, wash ke baad bhi shape kharab nahi hui.",
  },
  {
    id: "kartik-ece",
    name: "Kartikeya Gupta",
    meta: "ECE 2nd Year • DTU",
    hoodie: "DTU Heritage Drop",
    rating: 4,
    image: "/images/testimonials/review-cream-closeup.jpg",
    alt: "Close-up of the DTU Delhi EST 1941 heavyweight fleece hoodie",
    languageTag: "English",
    review:
      "Inside fleece stays soft even after a couple of washes and the print quality is super crisp up close. Took a day extra for pickup coordination near AB4, otherwise easily a 5-star pick.",
  },
];

function StarRow({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={13}
          className={
            star <= rating
              ? "fill-[#781215] text-[#781215]"
              : "fill-[#E2D6C3]/40 text-[#D4C5B2]"
          }
        />
      ))}
    </div>
  );
}

export default function TestimonialsSection() {
  return (
    <section
      id="testimonials"
      className="scroll-mt-20 border-t border-[#E2D6C3] bg-gradient-to-b from-[#FAF6EE] to-[#F3ECE0]/60"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8 py-16 md:py-20">
        {/* Header + 4.5★ / 55+ Reviews Summary */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-[11px] tracking-[0.26em] text-[#781215] font-bold uppercase mb-2">
              Spotted Across Campus
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#1E1614] leading-tight">
              Worn by{" "}
              <span className="italic font-semibold text-[#781215]">
                Real DTUites.
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-[#6E5D53] mt-2 max-w-xl">
              From 8 AM lectures at AB4 to late-night hostel chai runs—honest feedback
              from students wearing our 400 GSM fleece drops.
            </p>
          </div>

          <div className="inline-flex items-center gap-4 bg-white border border-[#E2D6C3] rounded-2xl px-5 py-3.5 shadow-xs self-start md:self-auto shrink-0">
            <div className="text-center pr-4 border-r border-[#E2D6C3]">
              <p className="font-serif text-3xl font-extrabold leading-none text-[#781215]">
                4.5
              </p>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#6E5D53] mt-1">
                Out of 5
              </p>
            </div>
            <div>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4].map((i) => (
                  <Star key={i} size={15} className="fill-[#781215] text-[#781215]" />
                ))}
                {/* Half star visual */}
                <span className="relative inline-block w-[15px] h-[15px]">
                  <Star size={15} className="fill-[#E2D6C3]/50 text-[#D4C5B2]" />
                  <span className="absolute inset-0 overflow-hidden w-[50%]">
                    <Star size={15} className="fill-[#781215] text-[#781215]" />
                  </span>
                </span>
              </div>
              <p className="text-xs font-bold text-[#1E1614] mt-1">
                Reviewed by 55+ Users
              </p>
              <p className="text-[10px] text-[#6E5D53]">
                Verified DTU students &amp; alumni
              </p>
            </div>
          </div>
        </div>

        {/* Photo-led Testimonial Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {TESTIMONIALS.map((item) => (
            <article
              key={item.id}
              className="group bg-white border border-[#E2D6C3] rounded-2xl overflow-hidden shadow-xs hover:shadow-md hover:border-[#781215]/45 transition-all flex flex-col"
            >
              <div className="relative aspect-[3/4] w-full bg-[#EFE5D6] overflow-hidden">
                <Image
                  src={item.image}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                  className="object-cover object-top group-hover:scale-103 transition-transform duration-300"
                />
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#1E1614]/80 backdrop-blur-xs text-[#FAF6EE] text-[10px] font-bold tracking-[0.12em] uppercase">
                  {item.hoodie}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <StarRow rating={item.rating} />
                    <Quote size={13} className="text-[#D4C5B2] shrink-0" />
                  </div>
                  <p className="text-xs text-[#1E1614]/90 leading-relaxed">
                    &ldquo;{item.review}&rdquo;
                  </p>
                </div>

                <div className="pt-2.5 border-t border-[#E2D6C3]/70 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#1E1614] truncate flex items-center gap-1">
                      {item.name}
                      <BadgeCheck size={13} className="text-[#781215] shrink-0" />
                    </p>
                    <p className="text-[10px] text-[#6E5D53] truncate">{item.meta}</p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
