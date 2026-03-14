export const DAILY_TARGETS = {
  calories: '3,100', protein: 180, carbs: 380, fat: 80,
  water: '3.5L+',
};

export const MEALS = [
  {
    id: 'meal1', name: 'Breakfast', time: '7:15 AM',
    options: [
      { label: 'Overnight Oats', items: '100g oats + banana + 30g whey + 15g peanut butter', macros: { cal: 650, p: 40, c: 85, f: 16 } },
      { label: 'Eggs + Toast', items: '4 eggs scrambled + 2 toast + banana + butter', macros: { cal: 660, p: 35, c: 68, f: 26 } },
    ],
  },
  {
    id: 'meal2', name: 'Post-Workout', time: '9:00 AM',
    options: [
      { label: 'Shake + Rice Cakes', items: '40g whey shake + 3 rice cakes + banana', macros: { cal: 420, p: 38, c: 55, f: 4 } },
    ],
  },
  {
    id: 'meal3', name: 'Lunch', time: '1:30 PM',
    options: [
      { label: 'Chicken Rice Bowl', items: '200g chicken + 180g rice + veggies + 1 tbsp oil', macros: { cal: 680, p: 50, c: 72, f: 16 } },
      { label: 'Paneer + Roti', items: '150g paneer + 3 roti + dal + salad', macros: { cal: 720, p: 40, c: 70, f: 30 } },
      { label: 'Egg Fried Rice', items: '4 eggs + 180g rice + veggies + soy sauce', macros: { cal: 660, p: 34, c: 74, f: 24 } },
    ],
  },
  {
    id: 'meal4', name: 'Work Snack', time: '5:30 PM',
    options: [
      { label: 'Yogurt + Nuts', items: '200g Greek yogurt + 40g nuts + fruit', macros: { cal: 420, p: 24, c: 32, f: 22 } },
      { label: 'Protein Bar', items: 'Protein bar (20g+ protein) + banana + handful trail mix', macros: { cal: 430, p: 28, c: 42, f: 14 } },
    ],
  },
  {
    id: 'meal5', name: 'Dinner', time: '9:30 PM',
    options: [
      { label: 'Chicken + Rice', items: '200g chicken + rice or 2 roti + sabzi', macros: { cal: 620, p: 44, c: 56, f: 18 } },
      { label: 'Fish + Sweet Potato', items: '200g fish + 250g sweet potato + veggies', macros: { cal: 600, p: 42, c: 58, f: 16 } },
      { label: 'Egg Bhurji + Roti', items: '4 eggs + 2 whites bhurji + 3 roti + dal', macros: { cal: 650, p: 40, c: 58, f: 26 } },
    ],
  },
];

export const SUPPLEMENTS = [
  { name: 'Creatine Monohydrate', dose: '5g', timing: 'any time, with meal' },
  { name: 'Whey Protein', dose: '30-40g', timing: 'post-workout + as needed' },
  { name: 'Vitamin D3', dose: '2000-4000 IU', timing: 'morning with fat' },
  { name: 'Magnesium Glycinate', dose: '200-400mg', timing: 'before bed' },
  { name: 'Omega-3 Fish Oil', dose: '2-3g EPA+DHA', timing: 'with any meal' },
  { name: 'Caffeine', dose: '200mg', timing: 'pre-workout, before 12 PM' },
];

export const MEAL_PREP = [
  'Cook 1kg chicken breast',
  'Boil 20 eggs',
  'Cook large batch of rice (6 portions)',
  'Wash and chop vegetables',
  'Portion overnight oats into 5 jars',
  'Portion nuts into 5 bags (~40g each)',
  'Buy weekly fruit (bananas, apples)',
  'Check whey protein stock (~500g/week)',
  'Prep curry/dal base for dinners',
];
