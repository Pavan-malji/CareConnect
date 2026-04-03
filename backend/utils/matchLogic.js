const toLowerArray = (arr = []) => arr.map((item) => String(item).toLowerCase());

// Uses Euclidean distance for simple proximity scoring.
const calculateDistance = (a, b) => {
  const dLat = a.lat - b.lat;
  const dLng = a.lng - b.lng;
  return Math.sqrt(dLat * dLat + dLng * dLng);
};

const calculateScore = (volunteer, request) => {
  let score = calculateDistance(volunteer.location, request.location);

  const volunteerSkills = toLowerArray(volunteer.skills);
  const requestKeywords = [request.type, request.title, request.description]
    .join(" ")
    .toLowerCase();

  const skillMatches = volunteerSkills.filter((skill) =>
    requestKeywords.includes(skill)
  ).length;

  // Lower score is better, so matching skills reduce score.
  score -= skillMatches * 5;

  // Available volunteers are prioritized with a lower score.
  if (volunteer.available) {
    score -= 10;
  } else {
    score += 1000;
  }

  return score;
};

const findBestVolunteer = (request, volunteers = []) => {
  if (!volunteers.length) {
    return null;
  }

  let bestVolunteer = null;
  let bestScore = Infinity;

  volunteers.forEach((volunteer) => {
    const score = calculateScore(volunteer, request);
    if (score < bestScore) {
      bestScore = score;
      bestVolunteer = volunteer;
    }
  });

  if (!bestVolunteer) {
    return null;
  }

  return {
    volunteer: bestVolunteer,
    score: bestScore,
  };
};

module.exports = {
  calculateScore,
  findBestVolunteer,
};
