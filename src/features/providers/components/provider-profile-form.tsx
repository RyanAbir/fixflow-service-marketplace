"use client";

import { useFormState, useFormStatus } from "react-dom";
import { updateProviderProfileAction } from "@/features/providers/actions";
import { PROVIDER_DEFAULT_STATE } from "@/features/providers/types";

type ProviderProfileFormProps = {
  provider: {
    fullName: string;
    phone: string;
    serviceCategories: Array<{ category: { id: string } }>;
    serviceAreas: Array<{ area: { id: string } }>;
  };
  categories: Array<{
    id: string;
    name: string;
    description: string | null;
  }>;
  areas: Array<{
    id: string;
    name: string;
    city: string;
    zone: string | null;
  }>;
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
    >
      {pending ? "Saving profile..." : "Save profile"}
    </button>
  );
}

export function ProviderProfileForm({ provider, categories, areas }: ProviderProfileFormProps) {
  const [state, formAction] = useFormState(updateProviderProfileAction, PROVIDER_DEFAULT_STATE);
  const selectedCategoryIds = new Set(provider.serviceCategories.map((link) => link.category.id));
  const selectedAreaIds = new Set(provider.serviceAreas.map((link) => link.area.id));

  return (
    <form action={formAction} className="mt-6 space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="fullName" className="mb-1 block text-sm font-medium">
            Full name
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            defaultValue={provider.fullName}
            className="w-full rounded border px-3 py-2"
            required
          />
          {state.fieldErrors?.fullName && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.fullName[0]}</p>}
        </div>

        <div>
          <label htmlFor="phone" className="mb-1 block text-sm font-medium">
            Phone
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            defaultValue={provider.phone}
            className="w-full rounded border px-3 py-2"
            required
          />
          {state.fieldErrors?.phone && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.phone[0]}</p>}
        </div>
      </div>

      <fieldset>
        <legend className="text-sm font-semibold text-slate-900">Service categories</legend>
        {state.fieldErrors?.categoryIds && (
          <p className="mt-1 text-xs text-red-600">{state.fieldErrors.categoryIds[0]}</p>
        )}
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {categories.map((category) => (
            <label key={category.id} className="flex gap-2 rounded-lg border border-slate-200 p-3 text-sm">
              <input
                name="categoryIds"
                type="checkbox"
                value={category.id}
                defaultChecked={selectedCategoryIds.has(category.id)}
              />
              <span>
                <span className="block font-medium text-slate-900">{category.name}</span>
                {category.description && <span className="block text-slate-600">{category.description}</span>}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold text-slate-900">Service areas</legend>
        {state.fieldErrors?.areaIds && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.areaIds[0]}</p>}
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {areas.map((area) => (
            <label key={area.id} className="flex gap-2 rounded-lg border border-slate-200 p-3 text-sm">
              <input name="areaIds" type="checkbox" value={area.id} defaultChecked={selectedAreaIds.has(area.id)} />
              <span>
                <span className="block font-medium text-slate-900">{area.name}</span>
                <span className="block text-slate-600">
                  {area.city}
                  {area.zone ? `, ${area.zone}` : ""}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {state.message && (
        <p className={`text-sm ${state.success ? "text-green-700" : "text-red-600"}`}>{state.message}</p>
      )}

      <SubmitButton />
    </form>
  );
}
