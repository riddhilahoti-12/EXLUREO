import { apiClient } from './apiClient';

export const aiService = {
  /**
   * Generates AI recommendations based on user favorites and parameters
   */
  async getRecommendations(likedCountryIds = [], budget = 3000, preferences = {}, options = {}) {
    const countries = await apiClient.fetch('countries', options);
    
    // Fallback if user has no likes
    const likes = likedCountryIds.length > 0 ? likedCountryIds : ['india', 'japan', 'switzerland', 'france'];
    const favoriteCountries = countries.filter(c => likes.includes(c.id));

    // Calculate average stats of liked countries
    const avgAdventure = favoriteCountries.reduce((sum, c) => sum + c.adventureScore, 0) / favoriteCountries.length || 70;
    const avgLuxury = favoriteCountries.reduce((sum, c) => sum + c.luxuryScore, 0) / favoriteCountries.length || 70;
    const favoriteContinents = new Set(favoriteCountries.map(c => c.continent));

    const recommendations = [];

    // Filter out already liked countries
    const candidateCountries = countries.filter(c => !likes.includes(c.id));

    for (const country of candidateCountries) {
      let score = 0;
      const reasons = [];

      // 1. Budget Match (Closer is better, but under is excellent)
      if (country.budget <= budget) {
        score += 25;
        if (budget - country.budget < 500) {
          reasons.push(`Fits your budget profile perfectly ($${country.budget} est.)`);
        }
      } else {
        score -= 20; // penalize over-budget
      }

      // 2. Score Alignment (Adventure & Luxury Profile matching)
      const adventureDiff = Math.abs(country.adventureScore - avgAdventure);
      const luxuryDiff = Math.abs(country.luxuryScore - avgLuxury);
      
      if (adventureDiff < 15) {
        score += 15;
        if (country.adventureScore > 75) {
          reasons.push(`Matches your high preference for outdoor adventures`);
        }
      }
      if (luxuryDiff < 15) {
        score += 15;
        if (country.luxuryScore > 75) {
          reasons.push(`Offers premium luxury experiences you tend to enjoy`);
        }
      }

      // 3. Continent / Regional affinity
      if (favoriteContinents.has(country.continent)) {
        score += 10;
        reasons.push(`Located in ${country.continent.toUpperCase()} where you have active wishlists`);
      } else {
        // Broaden horizons suggestion
        score += 5;
      }

      // 4. Preferences/Style matching
      if (preferences.travelStyle) {
        if (preferences.travelStyle === 'solo' && country.adventureScore > 70) {
          score += 15;
          reasons.push(`Top-rated for solo backpackers and trail explorers`);
        } else if (preferences.travelStyle === 'family' && country.safetyScore > 70) {
          score += 15;
          reasons.push(`Highly family-friendly and easy to navigate`);
        } else if (preferences.travelStyle === 'luxury' && country.luxuryScore > 80) {
          score += 20;
          reasons.push(`Stunning 5-star spa retreats and luxury boutique stays`);
        }
      }

      if (score > 15 && reasons.length > 0) {
        // Find matching liked country to form the "Because you liked X -> Suggested Y" reasoning
        const similarLiked = favoriteCountries.find(fav => 
          fav.continent === country.continent || 
          Math.abs(fav.budget - country.budget) < 400
        ) || favoriteCountries[0];

        const matchReason = similarLiked 
          ? `Because you explored ${similarLiked.name} → we recommend ${country.name}` 
          : `Custom suggested for your travel profile`;

        recommendations.push({
          country,
          score,
          matchReason,
          reasons: reasons.slice(0, 3)
        });
      }
    }

    // Sort by recommendation score descending
    return recommendations.sort((a, b) => b.score - a.score).slice(0, 5);
  },

  /**
   * Generates custom instant AI search tips based on budget input
   */
  getInstantBudgetTips(budget) {
    if (budget < 1000) {
      return {
        tip: 'Optimize your budget with Southeast Asian gems like Thailand & Vietnam. Street food, high-value hostels, and shared shuttles keep expenses minimal.',
        destinations: ['thailand', 'vietnam', 'india']
      };
    } else if (budget < 2000) {
      return {
        tip: 'A budget of $1500–$2000 opens up beautiful European escapes in Spain or Greece, or luxury villas in Bali, Indonesia.',
        destinations: ['indonesia', 'spain', 'greece']
      };
    } else {
      return {
        tip: 'Uncapped budget! Experience cinematic fjords in Norway, high-alpine train journeys in Switzerland, or private reef villas in Maldives.',
        destinations: ['switzerland', 'norway', 'maldives']
      };
    }
  }
};
