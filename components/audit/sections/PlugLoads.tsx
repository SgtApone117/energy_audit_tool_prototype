"use client";

import { useAudit } from "@/lib/audit-context";
import { NumberField, SelectField, ToggleField, TextareaField } from "../fields";
import type {
  PowerManagementStatus,
  VendingMiserStatus,
  ServerRoomCooling,
} from "@/lib/audit-types";

const POWER_MANAGEMENT_OPTIONS = [
  { value: "yes_all", label: "Yes - All" },
  { value: "yes_some", label: "Yes - Some" },
  { value: "no", label: "No" },
  { value: "unknown", label: "Unknown" },
];

const VENDING_MISER_OPTIONS = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "some", label: "Some" },
];

const SERVER_COOLING_OPTIONS = [
  { value: "dedicated_ac", label: "Dedicated AC" },
  { value: "building_hvac", label: "Building HVAC" },
  { value: "none", label: "None" },
  { value: "na", label: "N/A" },
];

export function PlugLoads() {
  const { auditData, updateField } = useAudit();
  const data = auditData.plugLoads;

  return (
    <div className="space-y-8">
      {/* Office Equipment */}
      <section>
        <h3 className="text-lg font-semibold text-foreground mb-1">
          Office Equipment
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Computer and peripheral equipment inventory.
        </p>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <NumberField
            path="plugLoads.officeEquipment.computerCount"
            label="Computer Count"
            value={data.officeEquipment.computerCount}
            onChange={(v) =>
              updateField("plugLoads.officeEquipment.computerCount", v)
            }
            placeholder="e.g., 25"
            min={0}
          />
          <NumberField
            path="plugLoads.officeEquipment.monitorCount"
            label="Monitor Count"
            value={data.officeEquipment.monitorCount}
            onChange={(v) =>
              updateField("plugLoads.officeEquipment.monitorCount", v)
            }
            placeholder="e.g., 30"
            min={0}
          />
          <NumberField
            path="plugLoads.officeEquipment.printerCopierCount"
            label="Printer/Copier Count"
            value={data.officeEquipment.printerCopierCount}
            onChange={(v) =>
              updateField("plugLoads.officeEquipment.printerCopierCount", v)
            }
            placeholder="e.g., 4"
            min={0}
          />
          <SelectField
            path="plugLoads.officeEquipment.powerManagementEnabled"
            label="Power Management"
            value={data.officeEquipment.powerManagementEnabled}
            onChange={(v) =>
              updateField(
                "plugLoads.officeEquipment.powerManagementEnabled",
                v as PowerManagementStatus | null
              )
            }
            options={POWER_MANAGEMENT_OPTIONS}
          />
        </div>
      </section>

      {/* Appliances */}
      <section>
        <h3 className="text-lg font-semibold text-foreground mb-1">
          Appliances
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Vending machines, refrigerators, and breakroom equipment.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField
            path="plugLoads.appliances.vendingMachineCount"
            label="Vending Machine Count"
            value={data.appliances.vendingMachineCount}
            onChange={(v) =>
              updateField("plugLoads.appliances.vendingMachineCount", v)
            }
            placeholder="e.g., 2"
            min={0}
          />
          <SelectField
            path="plugLoads.appliances.vendingMachinesHaveMisers"
            label="Vending Machines Have Misers"
            value={data.appliances.vendingMachinesHaveMisers}
            onChange={(v) =>
              updateField(
                "plugLoads.appliances.vendingMachinesHaveMisers",
                v as VendingMiserStatus | null
              )
            }
            options={VENDING_MISER_OPTIONS}
          />
          <NumberField
            path="plugLoads.appliances.breakroomRefrigeratorCount"
            label="Breakroom Refrigerator Count"
            value={data.appliances.breakroomRefrigeratorCount}
            onChange={(v) =>
              updateField("plugLoads.appliances.breakroomRefrigeratorCount", v)
            }
            placeholder="e.g., 1"
            min={0}
          />
          <NumberField
            path="plugLoads.appliances.waterCoolerCount"
            label="Water Cooler Count"
            value={data.appliances.waterCoolerCount}
            onChange={(v) =>
              updateField("plugLoads.appliances.waterCoolerCount", v)
            }
            placeholder="e.g., 2"
            min={0}
          />
          <TextareaField
            path="plugLoads.appliances.otherAppliances"
            label="Other Appliances"
            value={data.appliances.otherAppliances}
            onChange={(v) =>
              updateField("plugLoads.appliances.otherAppliances", v)
            }
            placeholder="List any other significant appliances..."
            className="sm:col-span-2"
          />
        </div>
      </section>

      {/* Specialty Equipment */}
      <section>
        <h3 className="text-lg font-semibold text-foreground mb-1">
          Specialty Equipment
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Server rooms, motors, and specialty process loads.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <ToggleField
            path="plugLoads.specialtyEquipment.serverRoomPresent"
            label="Server Room Present"
            value={data.specialtyEquipment.serverRoomPresent}
            onChange={(v) =>
              updateField("plugLoads.specialtyEquipment.serverRoomPresent", v)
            }
          />
          <SelectField
            path="plugLoads.specialtyEquipment.serverRoomCooling"
            label="Server Room Cooling"
            value={data.specialtyEquipment.serverRoomCooling}
            onChange={(v) =>
              updateField(
                "plugLoads.specialtyEquipment.serverRoomCooling",
                v as ServerRoomCooling | null
              )
            }
            options={SERVER_COOLING_OPTIONS}
          />
          <ToggleField
            path="plugLoads.specialtyEquipment.industrialMotorsPresent"
            label="Industrial Motors Present"
            value={data.specialtyEquipment.industrialMotorsPresent}
            onChange={(v) =>
              updateField(
                "plugLoads.specialtyEquipment.industrialMotorsPresent",
                v
              )
            }
          />
          {data.specialtyEquipment.industrialMotorsPresent && (
            <TextareaField
              path="plugLoads.specialtyEquipment.motorInventory"
              label="Motor Inventory"
              value={data.specialtyEquipment.motorInventory}
              onChange={(v) =>
                updateField("plugLoads.specialtyEquipment.motorInventory", v)
              }
              placeholder="List motors with HP, age, VFD equipped..."
            />
          )}
          <TextareaField
            path="plugLoads.specialtyEquipment.commercialKitchenEquipment"
            label="Commercial Kitchen Equipment"
            value={data.specialtyEquipment.commercialKitchenEquipment}
            onChange={(v) =>
              updateField(
                "plugLoads.specialtyEquipment.commercialKitchenEquipment",
                v
              )
            }
            placeholder="List kitchen equipment if applicable..."
          />
          <TextareaField
            path="plugLoads.specialtyEquipment.otherSpecialtyLoads"
            label="Other Specialty Loads"
            value={data.specialtyEquipment.otherSpecialtyLoads}
            onChange={(v) =>
              updateField("plugLoads.specialtyEquipment.otherSpecialtyLoads", v)
            }
            placeholder="Any other significant electrical loads..."
          />
        </div>
      </section>
    </div>
  );
}
