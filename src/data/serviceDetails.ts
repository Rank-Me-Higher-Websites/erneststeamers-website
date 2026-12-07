export const serviceDetails = [
  {
    id: "upholstery",
    path: "/services/upholstery-cleaning/",
    title: "Upholstery Cleaning in Chicago & Suburbs | Ernest Steamers",
    description: "Request an in-home sofa, sectional or chair cleaning quote from our Franklin Park crew. Tell us which pieces need cleaning and where they are located.",
    heading: "Upholstery cleaning in Chicago and the suburbs",
    intro: "A three-seat sofa and a pair of armchairs are different jobs. Tell us which pieces you want cleaned so we can price the visit around your furniture.",
    jobCaption: "On this sofa, the technician uses a hand tool to clean the seat cushion right up to the seam.",
    section: "What to tell us about your furniture",
    tips: [
      ["List the pieces", "Count each sofa, sectional, ottoman or chair. For a sectional, describe the layout so the crew understands how much seating is involved."],
      ["Show us where it gets used", "Mention marks on armrests, seat cushions and the front of the back cushions. If you know the fabric or have a care label, include that information when you request the quote."],
      ["Describe access", "Include the service address and floor. For an apartment or condo, mention stairs, elevator access and any building rules that affect bringing equipment inside."],
    ],
    note: "Upholstery is quoted by piece and condition. The crew confirms the price and scheduling with you before the visit.",
    guide: "/blog/upholstery-cleaning-benefits/",
    guideLabel: "When to clean a sofa or upholstered chair",
  },
  {
    id: "rugs",
    path: "/services/area-rug-cleaning/",
    title: "In-Home Area Rug Cleaning in Chicago | Ernest Steamers",
    description: "Need a living-room rug or hallway runner cleaned at home? Get an area rug cleaning quote by size and condition in Chicago and the surrounding suburbs.",
    heading: "In-home area rug cleaning in Chicago and the suburbs",
    intro: "A runner by the door picks up a different kind of soil from a rug under a dining table. We clean area rugs on site. Describe each rug and where it sits when you request a visit.",
    jobCaption: "A rotary brush works across the patterned field of this rug. If you have a similar rug, include its dimensions and any care label when you ask for a quote.",
    section: "How to prepare a rug quote",
    tips: [
      ["Measure each rug", "Give the approximate length and width, including long hallway runners. List each rug separately so we can distinguish them in the quote."],
      ["Describe the surface", "Tell us about the pile, the material if known, and any areas affected by spills, pets or winter salt. If you have cleaning instructions from the maker, mention them."],
      ["Plan for an in-room visit", "Let us know what furniture sits on the rug and clear small or fragile items before the appointment. If you need pickup or off-site washing, ask about suitability before scheduling."],
    ],
    note: "Area rug pricing depends on size and condition. The team reviews those details with you before confirming the appointment.",
    guide: "/blog/winter-salt-slush-carpet-care/",
    guideLabel: "How winter salt and slush affect entryway fibers",
  },
];

export function serviceDestination(id: string) {
  return serviceDetails.find(detail => detail.id === id)?.path ?? `/services/#${id}`;
}
