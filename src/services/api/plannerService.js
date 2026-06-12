import { apiClient } from './apiClient';
import { placeService } from './placeService';

export const plannerService = {
  /**
   * Generates a fully populated day-by-day itinerary for a country
   */
  async generateItinerary(country, durationDays = 7, travelStyle = 'sightseeing', budgetLimit = 2000, options = {}) {
    const allPlaces = await placeService.getPlacesByCountryId(country.id, options);
    
    if (allPlaces.length === 0) {
      throw new Error(`No tourist attractions found for ${country.name} to generate an itinerary.`);
    }

    // Determine cost tiers based on budget limit and country average
    let accommodationTier = 'Comfort';
    let transportMethod = 'Train & Public Transit';
    let hotelCostPerNight = 80;
    let activityCostPerDay = 30;

    if (budgetLimit < 1200) {
      accommodationTier = 'Budget / Hostels';
      transportMethod = 'Local buses and shared shuttles';
      hotelCostPerNight = 35;
      activityCostPerDay = 15;
    } else if (budgetLimit > 3000) {
      accommodationTier = 'Luxury 5-Star / Boutique Resorts';
      transportMethod = 'Private chauffeur & flight transfers';
      hotelCostPerNight = 250;
      activityCostPerDay = 90;
    }

    const days = [];
    const placeQueue = [...allPlaces];

    for (let day = 1; day <= durationDays; day++) {
      // Pick a place of interest for this day, cycling through available places
      const placeIndex = (day - 1) % placeQueue.length;
      const place = placeQueue[placeIndex];

      // Select hotel from place's suggested hotels matching our tier
      let selectedHotel = place.suggestedHotels[0];
      if (accommodationTier.includes('Budget') && place.suggestedHotels[1]) {
        selectedHotel = place.suggestedHotels[1];
      } else if (accommodationTier.includes('Luxury') && place.suggestedHotels[0]) {
        selectedHotel = place.suggestedHotels[0];
      }

      // Activities breakdown based on place metadata
      const activities = [
        {
          time: '09:00 AM',
          name: `Explore ${place.name}`,
          description: `Spend the morning exploring the main sights. ${place.description}`,
          cost: Math.round(activityCostPerDay * 0.4)
        },
        {
          time: '02:00 PM',
          name: `Visit ${place.nearbyAttractions?.[0] || 'Local Center'}`,
          description: 'Explore neighboring spots, take pictures, and meet local guides.',
          cost: Math.round(activityCostPerDay * 0.3)
        },
        {
          time: '07:00 PM',
          name: `Dine at ${place.nearbyAttractions?.[1] || 'Traditional Market'}`,
          description: `Try local delicacies like those suggested: ${place.suggestedHotels?.[0]?.name || 'Traditional foods'}.`,
          cost: Math.round(activityCostPerDay * 0.3)
        }
      ];

      days.push({
        dayNumber: day,
        title: `Explore ${place.name}`,
        location: place.name,
        activities,
        lodging: {
          hotelName: selectedHotel.name,
          cost: selectedHotel.price || hotelCostPerNight,
          rating: selectedHotel.class || '4-Star'
        },
        transport: {
          method: transportMethod,
          cost: Math.round(hotelCostPerNight * 0.15)
        },
        tips: place.travelTips
      });
    }

    // Calculate totals
    const lodgingTotal = days.reduce((sum, d) => sum + d.lodging.cost, 0);
    const transportTotal = days.reduce((sum, d) => sum + d.transport.cost, 0);
    const activitiesTotal = days.reduce((sum, d) => sum + d.activities.reduce((s, a) => s + a.cost, 0), 0);
    const grandTotal = lodgingTotal + transportTotal + activitiesTotal;

    const isOverBudget = grandTotal > budgetLimit;

    return {
      countryId: country.id,
      countryName: country.name,
      durationDays,
      travelStyle,
      budgetLimit,
      costs: {
        lodging: lodgingTotal,
        transport: transportTotal,
        activities: activitiesTotal,
        total: grandTotal
      },
      isOverBudget,
      accommodationTier,
      transportMethod,
      days,
      suggestions: isOverBudget 
        ? [
            `Switch hotels from "${days[0].lodging.hotelName}" to local guesthouses to save $${Math.round(lodgingTotal * 0.4)}.`,
            `Use public high-speed rails instead of private rentals to cut transport costs by 50%.`,
            `Mix in free walking tours and public museums rather than premium guided activities.`
          ]
        : [
            `Your budget has a surplus of $${budgetLimit - grandTotal}! Consider upgrading to a luxury spa treatment on Day 3.`,
            `Add a local cooking masterclass or premium food tasting tour in the evening.`
          ]
    };
  },

  /**
   * Fetches pre-compiled multi-country package trails
   */
  async getPackages(options = {}) {
    return await apiClient.fetch('packages', options);
  }
};
