# support-internationalisation
Internationalisation classes for use by the various supporter sites such as [membership-frontend](https://github.com/guardian/membership-frontend) and [support-workers](https://github.com/guardian/support-workers)

Releasing to local repo
==================

Run `sbt +publishLocal`.


Releasing to Maven
==================

Releases use the [Scala library release workflow](https://github.com/guardian/gha-scala-library-release-workflow).
To release this module, run the **Release Scala library** workflow from the `Actions` tab on the `main` branch.
The workflow calculates the compatible version, publishes the artifacts, and updates the version file. It uses
organisation-level publishing credentials; developers do not need personal Sonatype or PGP credentials.
