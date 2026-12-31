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

interface PersonRowProps {
  person: Person;
  onClose: () => void;
}

function PersonName({ person: { name, email } }: { person: Person }) {
  return (
    <>
      <b>{name}</b>
      <small>{email}</small>
    </>
  );
}

export function PersonRow({
  person,
  onEdit,
}: {
  person: Person;
  onEdit: () => void;
}) {
  const allowed = PERMISSION_LABELS.filter(({ permission }) =>
    person.permissions.includes(permission),
  );

  return (
    <tr>
      <td>
        <PersonName person={person} />
      </td>
      <td>{person.roles.join(", ")}</td>
      <td>{allowed.map(({ label }) => label).join(", ")}</td>
      <td>
        <button
          type="button"
          className="button plain"
          aria-label={`Edit ${person.name}`}
          onClick={onEdit}
        >
          Edit
        </button>
      </td>
    </tr>
  );
}

/** The same row, with everything you can change about them. */
export function PersonEditor({ person, onClose }: PersonRowProps) {
  const { id, name, roles, permissions } = person;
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
        <PersonName person={person} />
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
        {PERMISSION_LABELS.map(({ permission, label }) => (
          <label key={permission} className="check">
            <input
              type="checkbox"
              checked={permissions.includes(permission)}
              disabled={isBusy}
              onChange={({ target }) =>
                permissionAction.run(id, permission, target.checked)
              }
            />
            {label}
          </label>
        ))}
      </td>
      <td>
        <div className="row">
          <button type="button" className="button" onClick={onClose}>
            Done
          </button>
          <DeleteButton
            isDisabled={isBusy}
            onDelete={() => deleteAction.run(id)}
          />
        </div>
      </td>
    </tr>
  );
}
