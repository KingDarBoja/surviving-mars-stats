import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, Observable, shareReplay, throwError } from 'rxjs';

import type {
  AchievementsDataset,
  BuildingsDataset,
  ColonistsDataset,
  CommandersDataset,
  FactionsDataset,
  LandingSpotsDataset,
  LawsAndPoliciesDataset,
  MapsDataset,
  MilestonesDataset,
  ResourcesDataset,
  SponsorsDataset,
  TechTreeDataset,
} from '../schemas/relaunched.schemas';

@Injectable({ providedIn: 'root' })
export class RelaunchedDataService {
  private readonly http = inject(HttpClient);
  private readonly _cache = new Map<string, Observable<unknown>>();

  getAchievements(): Observable<AchievementsDataset> {
    return this.fetchCached<AchievementsDataset>(
      'relaunched/data/achievements.json',
    );
  }

  getBuildings(): Observable<BuildingsDataset> {
    return this.fetchCached<BuildingsDataset>(
      'relaunched/data/buildings.json',
    );
  }

  getColonists(): Observable<ColonistsDataset> {
    return this.fetchCached<ColonistsDataset>(
      'relaunched/data/colonists.json',
    );
  }

  getCommanders(): Observable<CommandersDataset> {
    return this.fetchCached<CommandersDataset>(
      'relaunched/data/commanders.json',
    );
  }

  getFactions(): Observable<FactionsDataset> {
    return this.fetchCached<FactionsDataset>('relaunched/data/factions.json');
  }

  getLandingSpots(): Observable<LandingSpotsDataset> {
    return this.fetchCached<LandingSpotsDataset>(
      'relaunched/data/landing_spots.json',
    );
  }

  getLawsAndPolicies(): Observable<LawsAndPoliciesDataset> {
    return this.fetchCached<LawsAndPoliciesDataset>(
      'relaunched/data/laws_and_policies.json',
    );
  }

  getMaps(): Observable<MapsDataset> {
    return this.fetchCached<MapsDataset>('relaunched/data/maps.json');
  }

  getMilestones(): Observable<MilestonesDataset> {
    return this.fetchCached<MilestonesDataset>(
      'relaunched/data/milestones.json',
    );
  }

  getResources(): Observable<ResourcesDataset> {
    return this.fetchCached<ResourcesDataset>(
      'relaunched/data/resources.json',
    );
  }

  getSponsors(): Observable<SponsorsDataset> {
    return this.fetchCached<SponsorsDataset>('relaunched/data/sponsors.json');
  }

  getTechTree(): Observable<TechTreeDataset> {
    return this.fetchCached<TechTreeDataset>('relaunched/data/tech_tree.json');
  }

  private fetchCached<T>(path: string): Observable<T> {
    const existing = this._cache.get(path);
    if (existing) {
      return existing as Observable<T>;
    }

    const request$ = this.http.get<T>(path).pipe(
      catchError((err) => {
        this._cache.delete(path);
        return throwError(() => err);
      }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );

    this._cache.set(path, request$);
    return request$;
  }
}
