export const CP_NAME_LIMIT = 128;

const trimName = (name) => typeof name === "string" ? name.trim() : "";

export function profileIdentityPatch(cp, nickname) {
  return { cp_name: trimName(cp), char_name: trimName(nickname), is_setup_complete: true };
}

export function canSaveProfileIdentity(cp, nickname, cpList, manualCp) {
  const profile = profileIdentityPatch(cp, nickname);
  const { cp_name: party, char_name: name } = profile;
  return Boolean(name && name.length <= CP_NAME_LIMIT && party.length <= CP_NAME_LIMIT &&
    (!party || manualCp || cpList.includes(party)));
}

export function hasProfileIdentity(user) {
  // A nickname is the only required identity field. Newly created Discord
  // profiles still have an empty nickname and must complete onboarding.
  return Boolean(trimName(user?.char_name));
}
