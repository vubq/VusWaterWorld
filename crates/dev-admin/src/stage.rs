//! Prepare a playable layout on a DEV copy. The caller only saves the final
//! revision, after every position and the round trip through storage pass.
use simulation::{Action, Balance, Game};
use storage::Error;

pub fn stage(game: &mut Game, steps: &[&str]) -> Result<(), Error> {
    if steps.is_empty() || !game.sites.is_empty() || !game.production.is_empty() {
        return Err("Provide a layout and finish pending orders first".into());
    }
    let rules = Balance::load("")?;
    for step in steps {
        let tokens: Vec<_> = step.split(':').collect();
        let (kind, x, z, turned) = match tokens.as_slice() {
            ["floor", x, z] => (0, x.parse()?, z.parse()?, false),
            ["tent", x, z, axis @ ("x" | "z")] => (11, x.parse()?, z.parse()?, *axis == "x"),
            ["move", a, b, x, z] => {
                // Only dry, idle workstations without separate state.
                let from = (a.parse()?, b.parse()?);
                let i = game
                    .buildings
                    .iter()
                    .position(|&(k, u, v)| (u, v) == from && matches!(k, 5 | 8 | 9))
                    .ok_or("Expected an idle workbench or stove")?;
                let (k, _, _) = game.buildings.remove(i);
                let rotated = game.turned.contains(&from);
                game.turned.retain(|&c| c != from);
                (k, x.parse()?, z.parse()?, rotated)
            }
            ["sleep", id] => {
                let i = id.parse::<usize>()?;
                if game.housing_capacity() == 0 {
                    return Err("No usable tent".into());
                }
                let p = game.people.get_mut(i).ok_or("Invalid person")?;
                if p.health == 0 {
                    return Err("Person is not alive".into());
                }
                p.fatigue = 98;
                for _ in 0..60 {
                    game.apply(Action::Tick { steps: 1 }, &rules)?;
                    if game.people[i].sleeping_in.is_some() {
                        break;
                    }
                }
                if game.people[i].sleeping_in.is_none() {
                    return Err("Person did not enter a tent".into());
                }
                continue;
            }
            _ => {
                return Err(
                    "Expected floor:x:z, tent:x:z:axis, move:x:z:x:z or sleep:index".into(),
                );
            }
        };
        let command = if turned {
            Action::BuildTurned { kind, x, z }
        } else {
            Action::Build { kind, x, z }
        };
        game.apply(command, &rules)?;
        game.sites.pop().ok_or("Missing planned site")?;
        game.buildings.push((kind, x, z));
        if turned {
            game.turned.push((x, z));
        }
        game.upgrade(storage::FORMAT)?;
    }
    if storage::decode(storage::FORMAT, &serde_json::to_string(game)?)? != *game {
        return Err("Staged save changed during validation".into());
    }
    Ok(())
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn stage_uses_real_entry_and_checks_space() {
        let mut g = Game::default();
        stage(&mut g, &["tent:1:-2:z", "sleep:0"]).unwrap();
        assert!(g.people[0].resting);
        assert_eq!(g.people[0].sleeping_in, Some((1, -2)));
        assert!(stage(&mut g, &["tent:1:-2:z"]).is_err());
    }
}
