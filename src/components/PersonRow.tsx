"use client";

import { deleteUser, setPermission, setRoles } from "@/server/actions";
import { PERMISSIONS } from "@/server/permissions";
import { DeleteButton } from "@/ui/forms/DeleteButton";
import { ResultLine } from "@/ui/forms/ResultLine";
import { Select } from "@/ui/forms/Select";
import { useAction } from "@/ui/forms/useAction";
import { getRoleOptions } from "@/ui/roles";

export interface Person {
  id: string;
  name: string;
  email: string;
  roles: string[];
  permissions: string[];
}

const PERMISSION_LABELS = [
  { permission: PERMISSIONS.createEvents, label: "Create events" },
  { permission: PERMISSIONS.editEvents, label: "Edit events" },
  { permission: PERMISSIONS.deleteEvents, label: "Delete events" },
  { permission: PERMISSIONS.admin, label: "Admin" },
];

const ADD_ROLE = "Add a role";

export function PersonRow({ person }: { person: Person }) {
  const { id, name, email, roles, permissions } = person;
  const rolesAction = useAction(setRoles);
  const permissionAction = useAction(setPermission);
  const deleteAction = useAction(deleteUser);
  const actions = [rolesAction, permissionAction, deleteAction];
  const isBusy = actions.some((action) => action.isBusy);
  const failed = actions.find((action) => action.result.error);
  const options = getRoleOptions(new Date().getFullYear()).filter(
    (role) => !roles.includes(role),
  );

  const addRole = (role: string): void => {
    if (role !== ADD_ROLE) {
      rolesAction.run(id, [...roles, role]);
    }
  };

  const removeRole = (role: string): void => {
    rolesAction.run(
      id,
      roles.filter((other) => other !== role),
    );
  };

  return (
    <tr>
      <td>
        <b>{name}</b>
        <small>{email}</small>
        {failed && <ResultLine result={failed.result} />}
      </td>
      <td>
        <div className="row">
          {roles.map((role) => (
            <button
              key={role}
              type="button"
              className="chip"
              aria-label={`Remove ${role}`}
              title={`Remove ${role}`}
              disabled={isBusy}
              onClick={() => removeRole(role)}
            >
              {role}
            </button>
          ))}
          <Select
            label={`Add a role for ${name}`}
            options={[ADD_ROLE, ...options]}
            value={ADD_ROLE}
            isDisabled={isBusy}
            onPick={addRole}
          />
        </div>
      </td>
      <td>
        <div className="pairs">
          {PERMISSION_LABELS.map(({ permission, label }) => {
            const isOn = permissions.includes(permission);

            return (
              <button
                key={permission}
                type="button"
                className="chip"
                aria-pressed={isOn}
                disabled={isBusy}
                onClick={() => permissionAction.run(id, permission, !isOn)}
              >
                {label}
              </button>
            );
          })}
        </div>
      </td>
      <td>
        <DeleteButton
          isDisabled={isBusy}
          onDelete={() => deleteAction.run(id)}
        />
      </td>
    </tr>
  );
}
