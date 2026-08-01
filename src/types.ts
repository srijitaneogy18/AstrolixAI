/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

   export interface PlanetData {
     name: string;
       longitude: number; // 0 to 360
         sign: string;      // Aries, Taurus, etc.
           signLongitude: number; // 0 to 30
             house: number;     // 1 to 12
               nakshatra: string; // Ashwini, Bharani, etc.
                 pada: number;      // 1 to 4
                   isRetrograde: boolean;
                   }

                   export interface ChartData {
                     planets: PlanetData[];
                       ascendant: {
                           longitude: number;
                               sign: string;
                                   signLongitude: number;
                                       nakshatra: string;
                                           pada: number;
                                             };
                                               ayanamsaName: string;
                                                 ayanamsaValue: number;
                                                 }

                                                 export interface Citation {
                                                   source: string; // e.g., "Brihat Parashara Hora Shastra Chapter 12, Verse 4"
                                                     text: string;   // retrieved text fragment
                                                       relevance: number; // confidence in match
                                                       }

                                                       export interface AgentResponse {
                                                         agentName: string;
                                                           role: string;
                                                             content: string;
                                                               confidenceScore: number; // 0 to 100
                                                                 citations: Citation[];
                                                                   recommendations: string[];
                                                                     emotionDetected?: {
                                                                         mood: string;
                                                                             intensity: string; // High, Medium, Low
                                                                                 tonalAdjustment: string;
                                                                                   };
                                                                                   }

                                                                                   export interface TimelineDataPoint {
                                                                                     period: string;       // e.g., "2026 - 2028"
                                                                                       age: number;
                                                                                         career: number;       // score out of 100
                                                                                           finance: number;      // score out of 100
                                                                                             relationship: number; // score out of 100
                                                                                               wellness: number;     // score out of 100
                                                                                                 keyEvent: string;     // major prediction
                                                                                                   astrologicalBasis: string; // planetary period/transit basis
                                                                                                   }

                                                                                                   export interface PersonalityTraits {
                                                                                                     mbti: string;
                                                                                                       bigFive: {
                                                                                                           openness: number;        // 0 to 100
                                                                                                               conscientiousness: number;
                                                                                                                   extraversion: number;
                                                                                                                       agreeableness: number;
                                                                                                                           neuroticism: number;
                                                                                                                             };
                                                                                                                               communicationStyle: string;
                                                                                                                                 leadershipPotential: string;
                                                                                                                                   learningStyle: string;
                                                                                                                                     decisionMaking: string;
                                                                                                                                     }

                                                                                                                                     export interface CompatibilityResult {
                                                                                                                                       score: number; // 0 to 100
                                                                                                                                         dimensions: {
                                                                                                                                             personality: number;
                                                                                                                                                 communication: number;
                                                                                                                                                     lifeGoals: number;
                                                                                                                                                         emotional: number;
                                                                                                                                                             astrological: number;
                                                                                                                                                               };
                                                                                                                                                                 strengths: string[];
                                                                                                                                                                   weaknesses: string[];
                                                                                                                                                                     conflictAreas: string[];
                                                                                                                                                                       remedies: string[];
                                                                                                                                                                         verdict: string;
                                                                                                                                                                         }

                                                                                                                                                                         export interface ScenarioResult {
                                                                                                                                                                           name: string;
                                                                                                                                                                             successProbability: number; // 0 to 100
                                                                                                                                                                               riskLevel: string; // High, Medium, Low
                                                                                                                                                                                 opportunityRating: number; // 1 to 10
                                                                                                                                                                                   confidenceScore: number;
                                                                                                                                                                                     pros: string[];
                                                                                                                                                                                       cons: string[];
                                                                                                                                                                                         astrologicalTiming: string; // transit info
                                                                                                                                                                                           summary: string;
                                                                                                                                                                                           }

                                                                                                                                                                                           export interface DecisionSimulation {
                                                                                                                                                                                             decisionQuery: string;
                                                                                                                                                                                               scenarios: ScenarioResult[];
                                                                                                                                                                                                 recommendation: string;
                                                                                                                                                                                                 }

                                                                                                                                                                                                 export interface DailyScheduleItem {
                                                                                                                                                                                                   timeSlot: string; // e.g., "08:00 AM - 10:00 AM"
                                                                                                                                                                                                     activity: string;
                                                                                                                                                                                                       type: 'productivity' | 'wellness' | 'meditation' | 'rest';
                                                                                                                                                                                                         focusTip: string;
                                                                                                                                                                                                         }

                                                                                                                                                                                                         export interface DailyPlannerData {
                                                                                                                                                                                                           schedule: DailyScheduleItem[];
                                                                                                                                                                                                             luckyColor: string;
                                                                                                                                                                                                               luckyNumber: number;
                                                                                                                                                                                                                 affirmation: string;
                                                                                                                                                                                                                   wellnessSuggestions: string[];
                                                                                                                                                                                                                     productivityHack: string;
                                                                                                                                                                                                                     }

                                                                                                                                                                                                                     export interface DreamInterpretationResult {
                                                                                                                                                                                                                       dream: string;
                                                                                                                                                                                                                         psychologicalInsight: string;
                                                                                                                                                                                                                           astrologicalConnection: string;
                                                                                                                                                                                                                             guidance: string;
                                                                                                                                                                                                                             }

                                                                                                                                                                                                                             export interface CareerResumeResult {
                                                                                                                                                                                                                               fileName: string;
                                                                                                                                                                                                                                 skillsExtracted: string[];
                                                                                                                                                                                                                                   identifiedGaps: string[];
                                                                                                                                                                                                                                     learningRoadmap: string[];
                                                                                                                                                                                                                                       astrologicalCareerStrategy: string;
                                                                                                                                                                                                                                       }

                                                                                                                                                                                                                                       export interface Message {
                                                                                                                                                                                                                                         id: string;
                                                                                                                                                                                                                                           sender: 'user' | 'agent' | 'orchestrator';
                                                                                                                                                                                                                                             agentName?: string;
                                                                                                                                                                                                                                               text: string;
                                                                                                                                                                                                                                                 timestamp: string;
                                                                                                                                                                                                                                                   agentDetails?: AgentResponse;
                                                                                                                                                                                                                                                   }

                                                                                                                                                                                                                                                   export interface UserProfile {
                                                                                                                                                                                                                                                     name: string;
                                                                                                                                                                                                                                                       birthDate: string; // YYYY-MM-DD
                                                                                                                                                                                                                                                         birthTime: string; // HH:MM
                                                                                                                                                                                                                                                           birthPlace: string; // City, Country
                                                                                                                                                                                                                                                             latitude: number;
                                                                                                                                                                                                                                                               longitude: number;
                                                                                                                                                                                                                                                                 timezone: number; // offset in hours, e.g. 5.5
                                                                                                                                                                                                                                                                   careerGoals: string;
                                                                                                                                                                                                                                                                     interests: string[];
                                                                                                                                                                                                                                                                     }

                                                                                                                                                                                                                                                                     export interface ReadingLandmark {
                                                                                                                                                                                                                                                                       name: string;
                                                                                                                                                                                                                                                                         observation: string;
                                                                                                                                                                                                                                                                           interpretation: string;
                                                                                                                                                                                                                                                                           }

                                                                                                                                                                                                                                                                           export interface PhysicalReadingAlignment {
                                                                                                                                                                                                                                                                             planet: string;
                                                                                                                                                                                                                                                                               rating: number;
                                                                                                                                                                                                                                                                                 description: string;
                                                                                                                                                                                                                                                                                 }

                                                                                                                                                                                                                                                                                 export interface PhysicalReadingResult {
                                                                                                                                                                                                                                                                                    readingType: 'palm' | 'face';
  overallInsight: string;
  landmarks: ReadingLandmark[];
  planetaryAlignments: PhysicalReadingAlignment[];
  remedies: string[];
  astrologicalResonance: string;
}
