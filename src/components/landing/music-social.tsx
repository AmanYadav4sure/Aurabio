import { Container } from "@/components/layout/container";
import { MusicPlayer } from "@/components/profile/music-player";
import { SocialPlatformIcon } from "@/components/profile/social-platform-icon";
import { featureDemoSocials, featureDemoTrack } from "./features-demo-data";

export function MusicSocial() {
  return (
    <section id="integrations" aria-labelledby="integrations-heading" className="features-section">
      <Container>
        <header className="features-section__heading">
          <h2 id="integrations-heading">Press play on the page.</h2>
          <p>Pin a track and the handles people need. The player waits for a click; the handles stay one tap away.</p>
        </header>
        <div className="features-media">
          <div className="features-media__player">
            <MusicPlayer config={featureDemoTrack} accent="#eee5ff" demo="showcase" />
          </div>
          <ul className="features-media__socials" aria-label="Demo social handles">
            {featureDemoSocials.map(({ platform, name, handle }) => (
              <li key={platform}>
                <span><SocialPlatformIcon platform={platform} className="size-4" />{name}</span>
                <span>{handle}</span>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
