"use client";

import { useFormState, useFormStatus } from "react-dom";
import { createBookingAction } from "@/features/bookings/actions";
import { BOOKING_DEFAULT_STATE } from "@/features/bookings/types";

type BookingFormProps = {
  categories: Array<{
    id: string;
    name: string;
    basePrice: number | null;
    inspectionCharge: number | null;
  }>;
  services: Array<{
    id: string;
    categoryId: string;
    name: string;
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
      {pending ? "Creating booking..." : "Create booking"}
    </button>
  );
}

export function BookingForm({ categories, services, areas }: BookingFormProps) {
  const [state, formAction] = useFormState(createBookingAction, BOOKING_DEFAULT_STATE);

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <div>
        <label htmlFor="categoryId" className="mb-1 block text-sm font-medium">
          Service category
        </label>
        <select id="categoryId" name="categoryId" className="w-full rounded border px-3 py-2" required>
          <option value="">Select a category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        {state.fieldErrors?.categoryId && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.categoryId[0]}</p>}
      </div>

      <div>
        <label htmlFor="serviceId" className="mb-1 block text-sm font-medium">
          Service
        </label>
        <select id="serviceId" name="serviceId" className="w-full rounded border px-3 py-2">
          <option value="">Select a service if applicable</option>
          {services.map((service) => (
            <option key={service.id} value={service.id}>
              {service.name}
            </option>
          ))}
        </select>
        {state.fieldErrors?.serviceId && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.serviceId[0]}</p>}
      </div>

      <div>
        <label htmlFor="applianceType" className="mb-1 block text-sm font-medium">
          Appliance type
        </label>
        <input
          id="applianceType"
          name="applianceType"
          type="text"
          className="w-full rounded border px-3 py-2"
          placeholder="Example: Split AC, double-door refrigerator"
        />
        {state.fieldErrors?.applianceType && (
          <p className="mt-1 text-xs text-red-600">{state.fieldErrors.applianceType[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="problemDescription" className="mb-1 block text-sm font-medium">
          Problem description
        </label>
        <textarea
          id="problemDescription"
          name="problemDescription"
          className="min-h-28 w-full rounded border px-3 py-2"
          required
        />
        {state.fieldErrors?.problemDescription && (
          <p className="mt-1 text-xs text-red-600">{state.fieldErrors.problemDescription[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="areaId" className="mb-1 block text-sm font-medium">
          Service area
        </label>
        <select id="areaId" name="areaId" className="w-full rounded border px-3 py-2" required>
          <option value="">Select an area</option>
          {areas.map((area) => (
            <option key={area.id} value={area.id}>
              {area.name}, {area.city}
            </option>
          ))}
        </select>
        {state.fieldErrors?.areaId && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.areaId[0]}</p>}
      </div>

      <div>
        <label htmlFor="address" className="mb-1 block text-sm font-medium">
          Full address
        </label>
        <textarea id="address" name="address" className="min-h-24 w-full rounded border px-3 py-2" required />
        {state.fieldErrors?.address && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.address[0]}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="preferredDate" className="mb-1 block text-sm font-medium">
            Preferred date
          </label>
          <input id="preferredDate" name="preferredDate" type="date" className="w-full rounded border px-3 py-2" />
          {state.fieldErrors?.preferredDate && (
            <p className="mt-1 text-xs text-red-600">{state.fieldErrors.preferredDate[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="preferredTimeSlot" className="mb-1 block text-sm font-medium">
            Preferred time
          </label>
          <input
            id="preferredTimeSlot"
            name="preferredTimeSlot"
            type="text"
            className="w-full rounded border px-3 py-2"
            placeholder="Example: 10:00 AM - 12:00 PM"
          />
          {state.fieldErrors?.preferredTimeSlot && (
            <p className="mt-1 text-xs text-red-600">{state.fieldErrors.preferredTimeSlot[0]}</p>
          )}
        </div>
      </div>

      {state.message && <p className="text-sm text-red-600">{state.message}</p>}

      <SubmitButton />
    </form>
  );
}
