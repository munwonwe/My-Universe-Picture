import { useOutletContext } from "react-router-dom";
import { Avatar, PageHeading, type Site } from "../components/Frame.tsx";

export function Owner() {
  const { profile } = useOutletContext<Site>();
  const fields = profile
    ? [
        ["하는 일", profile.occupation],
        ["관심사", profile.interests],
        ["취미", profile.hobbies],
        ["좋아하는 것", profile.favorites],
        ["가치관", profile.values],
        ["개인적인 목표", profile.goals],
      ].filter(([, value]) => value)
    : [];
  return (
    <>
      <PageHeading
        label="ROOM OWNER"
        title="주인장"
        description={profile?.intro}
      />
      {profile && (
        <section className="panel content-panel owner-page">
          <div className="identity">
            <Avatar profile={profile} />
            <div>
              <h2>{profile.nickname}</h2>
              <p>{profile.status}</p>
            </div>
          </div>
          {profile.about && <p className="prose">{profile.about}</p>}
          {!!fields.length && (
            <dl>
              {fields.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      )}
    </>
  );
}
