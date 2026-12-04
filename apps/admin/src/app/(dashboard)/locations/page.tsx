/**
 * Admin Locations & Serviceable Pincodes management page connected to PostgreSQL,
 * with complete Indian State -> District/City dropdowns and all searchable pincodes.
 */
'use client';

import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent } from '@/components/ui';

interface PincodeNode {
  id: string;
  code: string;
  active: boolean;
}

interface DistrictNode {
  id: string;
  name: string;
  active: boolean;
  pincodes: PincodeNode[];
}

interface CityNode {
  id: string;
  name: string;
  vendorsCount: number;
  active: boolean;
  districts: DistrictNode[];
}

interface StateNode {
  id: string;
  name: string;
  code: string;
  active: boolean;
  cities: CityNode[];
}

interface PincodeSearchItem {
  pincode: string;
  area: string;
  district: string;
  state: string;
}

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
        checked ? 'bg-[#127947]' : 'bg-gray-300'
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-4' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

export default function LocationsPage() {
  const [tree, setTree] = useState<StateNode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [allStates, setAllStates] = useState<string[]>([]);
  const [districtOptions, setDistrictOptions] = useState<string[]>([]);
  const [stateName, setStateName] = useState('');
  const [districtName, setDistrictName] = useState('');
  const [pincodeSearch, setPincodeSearch] = useState('');
  const [availablePincodes, setAvailablePincodes] = useState<PincodeSearchItem[]>([]);
  const [selectedPincodes, setSelectedPincodes] = useState<string[]>([]);
  const [isFetchingPincodes, setIsFetchingPincodes] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const filteredPincodes = useMemo(() => {
    const q = pincodeSearch.trim().toLowerCase();
    if (!q) return availablePincodes;
    return availablePincodes.filter(
      (item) =>
        item.pincode.toLowerCase().includes(q) ||
        item.area.toLowerCase().includes(q) ||
        item.district.toLowerCase().includes(q),
    );
  }, [availablePincodes, pincodeSearch]);

  const loadLocations = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/locations', { cache: 'no-store' });
      const data = (await res.json()) as { locations?: StateNode[]; message?: string };
      if (!res.ok) {
        throw new Error(data.message ?? 'Failed to load locations');
      }
      setTree(data.locations ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load locations');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadLocations();
  }, []);

  const loadStates = async () => {
    if (allStates.length > 0) return;
    try {
      const res = await fetch('/api/admin/locations/india-pincodes?mode=states');
      const data = (await res.json()) as { states?: string[] };
      setAllStates(data.states ?? []);
    } catch {
      setAllStates([]);
    }
  };

  const handleStateChange = async (nextState: string) => {
    setStateName(nextState);
    setDistrictName('');
    setDistrictOptions([]);
    setAvailablePincodes([]);
    setSelectedPincodes([]);
    setPincodeSearch('');

    if (!nextState) return;
    try {
      const params = new URLSearchParams({ mode: 'districts', state: nextState });
      const res = await fetch(`/api/admin/locations/india-pincodes?${params.toString()}`);
      const data = (await res.json()) as { districts?: string[] };
      setDistrictOptions(data.districts ?? []);
    } catch {
      setDistrictOptions([]);
    }
  };

  const handleDistrictChange = async (nextDistrict: string) => {
    setDistrictName(nextDistrict);
    setSelectedPincodes([]);
    setPincodeSearch('');

    if (!nextDistrict) {
      setAvailablePincodes([]);
      return;
    }

    setIsFetchingPincodes(true);
    try {
      const params = new URLSearchParams({ state: stateName, district: nextDistrict });
      const res = await fetch(`/api/admin/locations/india-pincodes?${params.toString()}`);
      const data = (await res.json()) as { items?: PincodeSearchItem[] };
      setAvailablePincodes(data.items ?? []);
    } catch {
      setAvailablePincodes([]);
    } finally {
      setIsFetchingPincodes(false);
    }
  };

  const toggleSelectPincode = (pin: string) => {
    setSelectedPincodes((prev) =>
      prev.includes(pin) ? prev.filter((p) => p !== pin) : [...prev, pin],
    );
  };

  const handleSelectAllFiltered = () => {
    const allCodes = filteredPincodes.map((item) => item.pincode);
    setSelectedPincodes((prev) => Array.from(new Set([...prev, ...allCodes])));
  };

  const handleToggle = async (
    level: 'state' | 'city' | 'district' | 'pincode',
    id: string,
    nextActive: boolean,
  ) => {
    try {
      const res = await fetch('/api/admin/locations', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ level, id, isActive: nextActive }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { message?: string };
        throw new Error(data.message ?? 'Failed to update status');
      }
      await loadLocations();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update status');
    }
  };

  const handleAddLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!stateName.trim() || !districtName.trim()) {
      setFormError('Please select a State and District.');
      return;
    }

    const finalPincodes =
      selectedPincodes.length > 0
        ? selectedPincodes
        : /^\d{6}$/.test(pincodeSearch.trim())
          ? [pincodeSearch.trim()]
          : [];

    if (finalPincodes.length === 0) {
      setFormError('Please select at least one pincode.');
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch('/api/admin/locations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stateName: stateName.trim(),
          cityName: districtName.trim(),
          districtName: districtName.trim(),
          pincodes: finalPincodes,
          isActive,
        }),
      });
      const data = (await res.json()) as { message?: string };
      if (!res.ok) {
        throw new Error(data.message ?? 'Failed to save location');
      }

      setStateName('');
      setDistrictName('');
      setDistrictOptions([]);
      setPincodeSearch('');
      setAvailablePincodes([]);
      setSelectedPincodes([]);
      setIsActive(true);
      setShowAddModal(false);
      await loadLocations();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save location');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-medium text-gray-500">Platform / Locations</div>
          <h1 className="mt-0.5 text-xl font-bold tracking-tight text-gray-900">
            Serviceable Locations &amp; Pincodes
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadLocations()}
            disabled={isLoading}
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            {isLoading ? 'Refreshing...' : 'Refresh'}
          </button>
          <button
            type="button"
            onClick={() => {
              setFormError(null);
              setShowAddModal(true);
              void loadStates();
            }}
            className="rounded-lg bg-[#127947] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95"
          >
            + Add Location
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      ) : null}

      {isLoading && tree.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-xs text-gray-400">
            Loading locations from database...
          </CardContent>
        </Card>
      ) : tree.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-xs text-gray-500">
            No locations added yet. Click <strong>+ Add Location</strong> to enable your first
            serviceable pincode.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {tree.map((state) => (
            <Card key={state.id}>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
                  <div>
                    <div className="text-sm font-bold text-gray-900">
                      {state.name}{' '}
                      <span className="text-[11px] font-medium text-gray-400">({state.code})</span>
                    </div>
                    <div className="text-[11px] text-gray-500">
                      {state.cities.length} cit{state.cities.length === 1 ? 'y' : 'ies'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        state.active
                          ? 'bg-[#EAF7F0] text-[#127947]'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {state.active ? 'Active' : 'Inactive'}
                    </span>
                    <ToggleSwitch
                      checked={state.active}
                      onChange={() => void handleToggle('state', state.id, !state.active)}
                      label={`Toggle ${state.name}`}
                    />
                  </div>
                </div>

                {state.cities.map((city) => (
                  <div
                    key={city.id}
                    className="rounded-lg border border-gray-100 bg-[#FAFAFA] p-3"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-xs font-bold text-gray-900">{city.name}</span>
                        <span className="ml-2 text-[11px] text-gray-500">
                          {city.vendorsCount} branch(es)
                        </span>
                      </div>
                      <ToggleSwitch
                        checked={city.active}
                        onChange={() => void handleToggle('city', city.id, !city.active)}
                        label={`Toggle ${city.name}`}
                      />
                    </div>

                    <div className="mt-2.5 space-y-2">
                      {city.districts.map((district) => (
                        <div
                          key={district.id}
                          className="rounded-lg border border-gray-200 bg-white px-3 py-2"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-gray-800">
                              {district.name}
                            </span>
                            <ToggleSwitch
                              checked={district.active}
                              onChange={() =>
                                void handleToggle('district', district.id, !district.active)
                              }
                              label={`Toggle ${district.name}`}
                            />
                          </div>

                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {district.pincodes.map((pin) => (
                              <button
                                key={pin.id}
                                type="button"
                                onClick={() =>
                                  void handleToggle('pincode', pin.id, !pin.active)
                                }
                                title="Click to toggle pincode active status"
                                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                                  pin.active
                                    ? 'border-[#127947]/30 bg-[#EAF7F0] text-[#127947]'
                                    : 'border-gray-200 bg-gray-100 text-gray-500'
                                }`}
                              >
                                {pin.code} · {pin.active ? 'Active' : 'Off'}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Location Modal */}
      {showAddModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-base font-bold text-gray-900">Add Serviceable Location</h2>
            <p className="mt-1 text-xs text-gray-500">
              Select a State and District to view all its pincodes, then search and select which
              pincodes to activate.
            </p>

            <form onSubmit={(e) => void handleAddLocation(e)} className="mt-4 space-y-3.5">
              {/* State Dropdown */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-700">State *</label>
                <select
                  value={stateName}
                  onChange={(e) => void handleStateChange(e.target.value)}
                  className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-xs text-gray-900 focus:border-[#127947] focus:outline-none"
                >
                  <option value="">Select a State...</option>
                  {allStates.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              {/* District / City Dropdown */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-700">
                  District / City *
                </label>
                <select
                  value={districtName}
                  disabled={!stateName}
                  onChange={(e) => void handleDistrictChange(e.target.value)}
                  className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-xs text-gray-900 focus:border-[#127947] focus:outline-none disabled:bg-gray-100 disabled:text-gray-400"
                >
                  <option value="">
                    {stateName ? 'Select a District...' : 'Select a State first'}
                  </option>
                  {districtOptions.map((dist) => (
                    <option key={dist} value={dist}>
                      {dist}
                    </option>
                  ))}
                </select>
              </div>

              {/* Searchable Pincode Picker */}
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-semibold text-gray-700">
                    Pincodes ({selectedPincodes.length} selected of {availablePincodes.length})
                  </label>
                  {filteredPincodes.length > 0 ? (
                    <div className="flex items-center gap-2 text-[11px]">
                      <button
                        type="button"
                        onClick={handleSelectAllFiltered}
                        className="font-semibold text-[#127947] hover:underline"
                      >
                        Select all ({filteredPincodes.length})
                      </button>
                      {selectedPincodes.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => setSelectedPincodes([])}
                          className="font-medium text-gray-500 hover:underline"
                        >
                          Clear
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>

                <input
                  type="text"
                  value={pincodeSearch}
                  onChange={(e) => setPincodeSearch(e.target.value)}
                  placeholder="Search pincode or area (e.g. 560038, Indiranagar)..."
                  className="h-9 w-full rounded-lg border border-gray-200 px-3 text-xs text-gray-900 focus:border-[#127947] focus:outline-none"
                />

                <div className="mt-2 max-h-48 overflow-y-auto rounded-lg border border-gray-200 bg-[#FAFAFA] p-2">
                  {isFetchingPincodes ? (
                    <div className="py-6 text-center text-xs text-gray-400">
                      Loading pincodes for {districtName}...
                    </div>
                  ) : filteredPincodes.length === 0 ? (
                    <div className="py-6 text-center text-xs text-gray-400">
                      {districtName
                        ? 'No matching pincodes found.'
                        : 'Select a State and District to load all pincodes.'}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                      {filteredPincodes.map((item) => {
                        const checked = selectedPincodes.includes(item.pincode);
                        return (
                          <button
                            key={item.pincode}
                            type="button"
                            onClick={() => toggleSelectPincode(item.pincode)}
                            className={`flex flex-col items-start rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                              checked
                                ? 'border-[#127947] bg-[#EAF7F0] text-[#127947]'
                                : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            <span className="text-xs font-bold">{item.pincode}</span>
                            <span className="w-full truncate text-[10px] opacity-80">
                              {item.area}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <label className="flex items-center gap-2 pt-1 text-xs font-medium text-gray-700">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#127947]"
                />
                Mark as active / serviceable immediately
              </label>

              {formError ? (
                <div className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                  {formError}
                </div>
              ) : null}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-lg bg-[#127947] px-4 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : 'Save Location'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
