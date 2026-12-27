//! Public defaults for the static DEV handbook. No DB, secrets or local overrides.
use serde_json::json;
use simulation::{
    BUILDABLE, Balance, Game, ITEMS, PROFESSIONS, RECIPES, STORAGE_SLOTS, ZONES, footprint,
    stack_limit,
};
fn main() {
    let balance = Balance::load("").expect("default balance");
    let game = Game::default();
    let buildings=BUILDABLE.iter().map(|&id| json!({"id":id,"size":footprint(id),"cost":balance.build[id],"work":balance.build_ticks[id]})).collect::<Vec<_>>();
    let stock = (0..ITEMS).map(|i| game.qty(i)).collect::<Vec<_>>();
    let limits = (0..ITEMS).map(stack_limit).collect::<Vec<_>>();
    let zones = (0..ZONES)
        .map(|z| balance.drift_items(z))
        .collect::<Vec<_>>();
    let data = json!({"parcels":simulation::PARCELS,"buildings":buildings,"recipes":RECIPES,"jobs":PROFESSIONS,"start":stock,"limits":limits,"zones":zones,"rackCost":simulation::rack_cost(),"slots":STORAGE_SLOTS,"crew":game.people.len(),"research":balance.research[2],"needsInterval":balance.needs_interval});
    println!("{}", serde_json::to_string_pretty(&data).unwrap());
}
