'use client';

import { useCallback, useState } from 'react';
import { locationService } from '@/services/location.service';
import { useMarket } from '@/providers/market-provider';
import type { Location } from '@/types';

export type CurrentLocationErrorCode =
  | 'unsupported'
  | 'denied'
  | 'position_unavailable'
  | 'resolver_failed'
  | 'unresolved';

function getBrowserPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    // A city/area selector does not require GPS-level accuracy. Desktop
    // browsers often have only Wi-Fi/network location available.
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: false,
      timeout: 20_000,
      maximumAge: 5 * 60_000,
    });
  });
}

export function useCurrentLocation(countryCode?: string) {
  const { market } = useMarket();
  const selectedCountry = (countryCode || market.code).toUpperCase();
  const [locating, setLocating] = useState(false);
  const [errorCode, setErrorCode] = useState<CurrentLocationErrorCode | null>(null);
  const clearError = useCallback(() => setErrorCode(null), []);

  const locate = useCallback(async (): Promise<Location | null> => {
    setErrorCode(null);
    if (typeof navigator === 'undefined' || !navigator.geolocation || !window.isSecureContext) {
      setErrorCode('unsupported');
      return null;
    }
    setLocating(true);
    try {
      let position: GeolocationPosition;
      try {
        position = await getBrowserPosition();
      } catch (error) {
        const code = typeof error === 'object' && error && 'code' in error
          ? Number(error.code) : 0;
        setErrorCode(code === 1 ? 'denied' : 'position_unavailable');
        return null;
      }
      try {
        const resolved = await locationService.reverse(
          position.coords.latitude, position.coords.longitude, selectedCountry,
        );
        if (!resolved) {
          setErrorCode('unresolved');
          return null;
        }
        return resolved;
      } catch {
        setErrorCode('resolver_failed');
        return null;
      }
    } finally {
      setLocating(false);
    }
  }, [selectedCountry]);

  return { locate, locating, errorCode, clearError };
}
