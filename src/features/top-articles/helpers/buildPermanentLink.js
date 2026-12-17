const buildPermanentLink = (origin, { country, access, date, continent }) => `${origin}/permanent/${country}_${access}_${date}_${continent}`;

export default buildPermanentLink;
